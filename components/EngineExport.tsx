import React, { useState } from 'react';
import { GeneratedAsset } from '../types';
import JSZip from 'jszip';

interface EngineExportProps {
  asset: GeneratedAsset | null;
}

const EngineExport: React.FC<EngineExportProps> = ({ asset }) => {
  const [isZipping, setIsZipping] = useState(false);

  if (!asset) return null;

  const handleDownload = async (type: 'main' | 'normal' | 'roughness' | 'orm' | 'height' | 'metallic' | 'ao' | 'spritesheet' | 'manifest', enginePrefix: string, suffix: string) => {
    // Determine URL based on asset type
    let url = asset.mediaType === 'VIDEO' ? asset.videoUrl : asset.imageUrl;
    let isBlob = false;
    
    // Override for maps and sheet
    if (type === 'normal' && asset.normalMapUrl) url = asset.normalMapUrl;
    if (type === 'roughness' && asset.roughnessMapUrl) url = asset.roughnessMapUrl;
    if (type === 'orm' && asset.ormMapUrl) url = asset.ormMapUrl;
    if (type === 'height' && asset.heightMapUrl) url = asset.heightMapUrl;
    if (type === 'metallic' && asset.metallicMapUrl) url = asset.metallicMapUrl;
    if (type === 'ao' && asset.aoMapUrl) url = asset.aoMapUrl;
    
    // For sprite sheets, we either use the specific URL if it was generated later, OR the main imageUrl if it WAS generated as a sheet
    if (type === 'spritesheet') {
        url = asset.spriteSheetUrl || (asset.isSpriteSheet ? asset.imageUrl : undefined);
    }

    if (type === 'manifest') {
        const manifest = {
            version: "1.0",
            tool: "CANN.ON.AI",
            id: asset.id,
            timestamp: new Date(asset.timestamp).toISOString(),
            parameters: {
                prompt: asset.prompt,
                model: asset.model,
                style: asset.style,
                seed: asset.seed,
                engineFormat: asset.engineFormat
            },
            assets: {
                main: asset.mediaType === 'VIDEO' ? 'video.mp4' : 'albedo.png',
                normal: asset.normalMapUrl ? 'normal.png' : null,
                roughness: asset.roughnessMapUrl ? 'roughness.png' : null,
                orm: asset.ormMapUrl ? 'orm.png' : null,
                height: asset.heightMapUrl ? 'height.png' : null,
                metallic: asset.metallicMapUrl ? 'metallic.png' : null,
                ao: asset.aoMapUrl ? 'ao.png' : null,
                spriteSheet: (asset.spriteSheetUrl || asset.isSpriteSheet) ? 'sheet.png' : null
            }
        };
        const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
        url = URL.createObjectURL(blob);
        isBlob = true;
    }

    if (!url) return;

    // FIX: Handle Data URIs (large files like Video) by converting to Blob URL
    // This prevents browser issues with long href attributes causing empty downloads
    if (url.startsWith('data:')) {
        try {
            const res = await fetch(url);
            const blob = await res.blob();
            url = URL.createObjectURL(blob);
            isBlob = true;
        } catch (e) {
            console.error("Failed to convert data URI to blob", e);
            // Fallback to original url if conversion fails
        }
    }

    const a = document.createElement('a');
    a.href = url;
    const timestamp = asset.timestamp;
    
    if (type === 'manifest') {
        a.download = `Asset_Manifest_${timestamp}.json`;
    } else if (asset.mediaType === 'VIDEO') {
        a.download = `Cutscene_${enginePrefix}_${timestamp}.mp4`;
    } else {
        a.download = `${enginePrefix}_${type === 'spritesheet' ? 'Sheet' : 'Sprite'}_${timestamp}${suffix}`;
    }
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    if (isBlob) URL.revokeObjectURL(url);
  };

  const handleZipDownload = async () => {
    if (!asset) return;
    setIsZipping(true);
    
    try {
        const zip = new JSZip();
        const timestamp = asset.timestamp;

        // Helper to fetch blob from base64/url
        const getBlob = async (url?: string) => {
            if (!url) return null;
            const res = await fetch(url);
            return await res.blob();
        };

        const mainBlob = await getBlob(asset.mediaType === 'VIDEO' ? asset.videoUrl : (asset.spriteSheetUrl || asset.imageUrl));
        if (!mainBlob) throw new Error("Could not load main asset");

        if (asset.mediaType === 'VIDEO') {
            // VIDEO BUNDLE
             const videoFolder = zip.folder("Video_Assets");
             videoFolder?.file("Cutscene.mp4", mainBlob);
        } else {
            // IMAGE BUNDLES
            // 1. UNITY FOLDER
            const unity = zip.folder("Unity_Asset");
            const unityTextures = unity?.folder("Textures");
            const unityMaterials = unity?.folder("Materials");
            const unityAnimations = unity?.folder("Animations");
            
            unityTextures?.file(asset.isSpriteSheet ? "SpriteSheet.png" : "Albedo.png", mainBlob);
            
            if (asset.normalMapUrl) {
                const normal = await getBlob(asset.normalMapUrl);
                if (normal) unityTextures?.file("NormalMap.png", normal);
            }
            if (asset.roughnessMapUrl) {
                const rough = await getBlob(asset.roughnessMapUrl);
                if (rough) unityTextures?.file("MaskMap.png", rough);
            }
            if (asset.metallicMapUrl) {
                const met = await getBlob(asset.metallicMapUrl);
                if (met) unityTextures?.file("Metallic.png", met);
            }
            if (asset.aoMapUrl) {
                const ao = await getBlob(asset.aoMapUrl);
                if (ao) unityTextures?.file("AmbientOcclusion.png", ao);
            }

            // 2. UNREAL ENGINE FOLDER
            const unreal = zip.folder("Unreal_Asset");
            const unrealContent = unreal?.folder("Content");
            const unrealTextures = unrealContent?.folder("Textures");
            const unrealMaterials = unrealContent?.folder("Materials");
            
            unrealTextures?.file(asset.isSpriteSheet ? "Flipbook_Source.png" : "BaseColor.png", mainBlob);

            if (asset.normalMapUrl) {
                const normal = await getBlob(asset.normalMapUrl);
                if (normal) unrealTextures?.file("Normal_GL.png", normal);
            }
            if (asset.ormMapUrl) {
                const orm = await getBlob(asset.ormMapUrl);
                if (orm) unrealTextures?.file("ORM_Packed.png", orm);
            }
            if (asset.heightMapUrl) {
                const height = await getBlob(asset.heightMapUrl);
                if (height) unrealTextures?.file("Height.png", height);
            }

            // 3. GODOT FOLDER
            const godot = zip.folder("Godot_Asset");
            const godotAssets = godot?.folder("assets");
            const godotTextures = godotAssets?.folder("textures");
            
            godotTextures?.file(asset.isSpriteSheet ? "SpriteSheet.png" : "albedo.png", mainBlob);
            
            if (asset.normalMapUrl) {
                const normal = await getBlob(asset.normalMapUrl);
                if (normal) godotTextures?.file("normal.png", normal);
            }
            if (asset.roughnessMapUrl) {
                const rough = await getBlob(asset.roughnessMapUrl);
                if (rough) godotTextures?.file("roughness.png", rough);
            }
            if (asset.metallicMapUrl) {
                const met = await getBlob(asset.metallicMapUrl);
                if (met) godotTextures?.file("metallic.png", met);
            }
            if (asset.aoMapUrl) {
                const ao = await getBlob(asset.aoMapUrl);
                if (ao) godotTextures?.file("ao.png", ao);
            }
            if (asset.heightMapUrl) {
                const height = await getBlob(asset.heightMapUrl);
                if (height) godotTextures?.file("height_depth.png", height);
            }
        }

        // 4. METADATA
        const manifest = {
            id: asset.id,
            prompt: asset.prompt,
            model: asset.model,
            seed: asset.seed
        };
        zip.file("asset_data.json", JSON.stringify(manifest, null, 2));

        // Generate and download
        const content = await zip.generateAsync({type:"blob"});
        const url = URL.createObjectURL(content);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `CANNON_Asset_Bundle_${timestamp}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

    } catch (e) {
        console.error("Zip generation failed", e);
        alert("Failed to generate asset bundle.");
    } finally {
        setIsZipping(false);
    }
  };

  const isSheet = asset.isSpriteSheet || !!asset.spriteSheetUrl;

  return (
    <div className="mt-8 border-t border-gray-700 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <h3 className="text-xl font-bold text-gray-200 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-neon-green">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l-9 5.25m9-5.25l9-5.25" />
            </svg>
            Backend Export
        </h3>
        
        <div className="flex gap-2 w-full md:w-auto">
             <button 
                onClick={() => handleDownload('manifest', 'Meta', '.json')}
                className="flex-1 md:flex-none text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-white border border-gray-600 hover:border-white px-3 py-2 rounded transition-all flex items-center justify-center gap-2"
            >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Manifest
            </button>
            
            {asset.mediaType === 'IMAGE' && (
                <button 
                    onClick={handleZipDownload}
                    disabled={isZipping}
                    className="flex-1 md:flex-none bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/50 hover:border-neon-blue text-neon-blue px-4 py-2 rounded text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_10px_rgba(0,243,255,0.1)] hover:shadow-[0_0_20px_rgba(0,243,255,0.3)]"
                >
                    {isZipping ? (
                        <>
                           <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                           Packing...
                        </>
                    ) : (
                        <>
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
                            Export Universal Bundle (.zip)
                        </>
                    )}
                </button>
            )}
            {asset.mediaType === 'VIDEO' && (
                 <button 
                    onClick={handleZipDownload}
                    disabled={isZipping}
                    className="flex-1 md:flex-none bg-neon-purple/10 hover:bg-neon-purple/20 border border-neon-purple/50 hover:border-neon-purple text-neon-purple px-4 py-2 rounded text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                    {isZipping ? 'Packing...' : 'Zip Video'}
                </button>
            )}
        </div>
      </div>
      
      {asset.mediaType === 'VIDEO' ? (
        // Video Export Options
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <button onClick={() => handleDownload('main', 'Universal', '.mp4')} className="bg-gray-800 border border-gray-600 rounded-lg p-4 hover:border-neon-purple hover:bg-gray-750 transition-all flex items-center justify-between group">
                <span className="font-bold text-gray-300 group-hover:text-white">Download MP4</span>
                <span className="text-neon-purple text-xs">H.264 High Quality</span>
             </button>
             <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 flex items-center justify-center text-gray-500 text-xs">
                Import as VideoStreamPlayer in Godot / MediaTexture in UE5
             </div>
        </div>
      ) : (
        // Image Export Options
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Unity */}
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-500 transition-colors">
                <div className="font-bold text-gray-300 mb-2 flex items-center gap-2 border-b border-gray-800 pb-2">
                    Unity (Standard)
                </div>
                <div className="space-y-2">
                    {isSheet ? (
                         <button onClick={() => handleDownload('spritesheet', 'Unity', '_Sheet.png')} className="w-full text-left text-xs bg-neon-green/20 hover:bg-neon-green/30 border border-neon-green/50 px-3 py-2 rounded text-white flex justify-between font-bold">
                            <span>Sprite Sheet</span> <span className="text-neon-green">PNG</span>
                        </button>
                    ) : (
                        <button onClick={() => handleDownload('main', 'Unity', '_Albedo.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400 flex justify-between">
                            <span>Albedo</span> <span className="text-neon-blue">RGBA</span>
                        </button>
                    )}
                    {asset.normalMapUrl && (
                        <button onClick={() => handleDownload('normal', 'Unity', '_Normal.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400 flex justify-between">
                            <span>Normal Map</span> <span className="text-neon-purple">RGB</span>
                        </button>
                    )}
                    {asset.roughnessMapUrl && (
                        <button onClick={() => handleDownload('roughness', 'Unity', '_Mask.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400 flex justify-between">
                            <span>Mask Map</span> <span className="text-green-500">M/O/H/S</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Unreal */}
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-500 transition-colors">
                <div className="font-bold text-gray-300 mb-2 flex items-center gap-2 border-b border-gray-800 pb-2">
                    Unreal Engine 5
                </div>
                <div className="space-y-2">
                    {isSheet ? (
                         <button onClick={() => handleDownload('spritesheet', 'UE5', '_Sheet.png')} className="w-full text-left text-xs bg-neon-green/20 hover:bg-neon-green/30 border border-neon-green/50 px-3 py-2 rounded text-white flex justify-between font-bold">
                            <span>Flipbook</span> <span className="text-neon-green">PNG</span>
                        </button>
                    ) : (
                        <button onClick={() => handleDownload('main', 'UE5', '_BaseColor.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400 flex justify-between">
                            <span>Base Color</span> <span className="text-neon-blue">RGB</span>
                        </button>
                    )}
                    {asset.normalMapUrl && (
                        <button onClick={() => handleDownload('normal', 'UE5', '_Normal.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400 flex justify-between">
                            <span>Normal</span> <span className="text-neon-purple">RGB</span>
                        </button>
                    )}
                    {asset.ormMapUrl && (
                        <button onClick={() => handleDownload('orm', 'UE5', '_ORM.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400 flex justify-between">
                            <span>ORM Packed</span> <span className="text-red-400">R:Occ G:Rough B:Met</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Godot */}
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-500 transition-colors">
                <div className="font-bold text-gray-300 mb-2 flex items-center gap-2 border-b border-gray-800 pb-2">
                    Godot 4
                </div>
                <div className="space-y-2">
                    {isSheet ? (
                         <button onClick={() => handleDownload('spritesheet', 'Godot', '_Sheet.png')} className="w-full text-left text-xs bg-neon-green/20 hover:bg-neon-green/30 border border-neon-green/50 px-3 py-2 rounded text-white font-bold">Download Sprite Sheet</button>
                    ) : (
                        <button onClick={() => handleDownload('main', 'Godot', '_albedo.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400">Download Albedo</button>
                    )}
                    {asset.normalMapUrl && <button onClick={() => handleDownload('normal', 'Godot', '_normal.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400">Download Normal</button>}
                    {asset.roughnessMapUrl && <button onClick={() => handleDownload('roughness', 'Godot', '_roughness.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400">Download Roughness</button>}
                    {asset.heightMapUrl && <button onClick={() => handleDownload('height', 'Godot', '_height.png')} className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-gray-400">Download Height/Depth</button>}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default EngineExport;