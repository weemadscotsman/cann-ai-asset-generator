import React, { useState } from 'react';
import { ModelType, ImageSize, RenderStyle, MediaType, VideoModel, AdvancedConfig } from '../types';

interface SettingsPanelProps {
  mediaType: MediaType;
  setMediaType: (t: MediaType) => void;
  
  // Image Props
  model: ModelType;
  setModel: (m: ModelType) => void;
  style: RenderStyle;
  setStyle: (s: RenderStyle) => void;
  imageSize: ImageSize;
  setImageSize: (s: ImageSize) => void;
  
  // New Animation Props
  assetMode: 'STATIC' | 'ANIMATION';
  setAssetMode: (m: 'STATIC' | 'ANIMATION') => void;
  animAction: string;
  setAnimAction: (a: string) => void;
  onGenerateAll: () => void; // New callback for batch generation

  // Video Props
  videoModel: VideoModel;
  setVideoModel: (m: VideoModel) => void;
  openRouterKey: string;
  setOpenRouterKey: (k: string) => void;
  openRouterModel: string;
  setOpenRouterModel: (m: string) => void;

  // Advanced
  advancedConfig: AdvancedConfig;
  setAdvancedConfig: (c: AdvancedConfig) => void;

  // Shared
  aspectRatio: string;
  setAspectRatio: (ar: string) => void;
  disabled: boolean;
  onStyleSelect: (style: string) => void;

  // New
  autoPbr?: boolean;
  setAutoPbr?: (v: boolean) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  mediaType,
  setMediaType,
  model,
  setModel,
  style,
  setStyle,
  imageSize,
  setImageSize,
  assetMode,
  setAssetMode,
  animAction,
  setAnimAction,
  onGenerateAll,
  videoModel,
  setVideoModel,
  openRouterKey,
  setOpenRouterKey,
  openRouterModel,
  setOpenRouterModel,
  advancedConfig,
  setAdvancedConfig,
  aspectRatio,
  setAspectRatio,
  disabled,
  onStyleSelect,
  autoPbr,
  setAutoPbr
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const quickStyles = mediaType === 'IMAGE' ? [
    { label: 'Pixel Art', value: 'Pixel art style, 16-bit, sharp edges' },
    { label: 'Cyberpunk', value: 'Cyberpunk neon style, glitch aesthetic' },
    { label: 'RPG Item', value: 'Fantasy RPG inventory icon, hand painted' },
    { label: 'Voxel', value: 'Voxel art, magicavoxel, blocky 3d' },
  ] : [
    { label: 'Cinematic', value: 'Cinematic lighting, movie grain, 4k' },
    { label: 'Game Intro', value: 'Video game cutscene intro, unreal engine 5 render' },
    { label: 'Loop', value: 'Seamless loop, background ambience' },
    { label: 'Anime', value: 'Anime opening style, high action' },
  ];

  const handleAdvancedChange = (key: keyof AdvancedConfig, value: any) => {
    setAdvancedConfig({ ...advancedConfig, [key]: value });
  };

  const animationActions = [
      { id: 'Walk Cycle', label: 'Walk' },
      { id: 'Run Cycle', label: 'Run' },
      { id: 'Idle Animation', label: 'Idle' },
      { id: 'Jump Animation', label: 'Jump' },
      { id: 'Fighting / Combat', label: 'Fight' },
      { id: 'Attacking (Melee)', label: 'Melee' },
      { id: 'Attacking (Ranged)', label: 'Ranged' },
      { id: 'Hiding / Crouch', label: 'Crouch' },
      { id: 'Hit Reaction', label: 'Hit' },
      { id: 'Death / Collapse', label: 'Death' }
  ];

  return (
    <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700 backdrop-blur-sm mb-6">
      
      {/* Mode Switcher */}
      <div className="flex gap-4 mb-6 border-b border-gray-800 pb-4">
        <button
            onClick={() => setMediaType('IMAGE')}
            disabled={disabled}
            className={`flex-1 py-3 px-4 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${
                mediaType === 'IMAGE' 
                ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue shadow-[0_0_15px_rgba(0,243,255,0.2)]' 
                : 'bg-gray-800 text-gray-500 border border-transparent hover:bg-gray-750'
            }`}
        >
            Backend Sprite Gen (2D/3D)
        </button>
        <button
            onClick={() => {
                setMediaType('VIDEO');
                if (aspectRatio !== '16:9' && aspectRatio !== '9:16') {
                    setAspectRatio('16:9');
                }
            }}
            disabled={disabled}
            className={`flex-1 py-3 px-4 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${
                mediaType === 'VIDEO' 
                ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple shadow-[0_0_15px_rgba(188,19,254,0.2)]' 
                : 'bg-gray-800 text-gray-500 border border-transparent hover:bg-gray-750'
            }`}
        >
            Cutscene Director
        </button>
      </div>

      {/* Content based on Mode */}
      {mediaType === 'IMAGE' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            
            {/* Output Mode Selector (New) */}
            <div className="md:col-span-3 grid grid-cols-2 gap-4 bg-black/20 p-2 rounded-lg border border-gray-800">
                <button
                    onClick={() => setAssetMode('STATIC')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                        assetMode === 'STATIC' 
                        ? 'bg-gray-700 text-white shadow-lg border border-gray-500' 
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2-2h-8a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    Single Asset
                </button>
                <button
                    onClick={() => setAssetMode('ANIMATION')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                        assetMode === 'ANIMATION' 
                        ? 'bg-neon-green/20 text-neon-green border border-neon-green/50 shadow-lg' 
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Sprite Sheet / Animation
                </button>
            </div>

            {/* Model Selector */}
            <div>
            <label className="block text-xs font-semibold text-neon-blue mb-2 uppercase tracking-wider">
                1. Select Backend Model
            </label>
            <div className="flex flex-col gap-2">
                <button
                onClick={() => setModel(ModelType.NANO_BANANA)}
                disabled={disabled}
                className={`text-left px-3 py-2 rounded-md border transition-all ${
                    model === ModelType.NANO_BANANA
                    ? 'bg-neon-blue/10 border-neon-blue text-white shadow-[0_0_10px_rgba(0,243,255,0.1)]'
                    : 'bg-gray-800 border-gray-700 text-gray-400'
                }`}
                >
                <div className="font-bold text-xs">Nano Banana (Flash)</div>
                <div className="text-[9px] opacity-70">Fastest • 2D/3D Optimized</div>
                </button>
                <button
                onClick={() => setModel(ModelType.NANO_BANANA_PRO)}
                disabled={disabled}
                className={`text-left px-3 py-2 rounded-md border transition-all ${
                    model === ModelType.NANO_BANANA_PRO
                    ? 'bg-neon-purple/10 border-neon-purple text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400'
                }`}
                >
                <div className="font-bold text-xs">Nano Banana Pro</div>
                <div className="text-[9px] opacity-70">High Def • 4K Support</div>
                </button>
            </div>
            </div>

            {/* Style & Res */}
            <div className="flex flex-col gap-4">
            <div>
                <label className="block text-xs font-semibold text-white mb-2 uppercase tracking-wider">
                2. Output Style
                </label>
                <div className="flex flex-col gap-2">
                    <button
                    onClick={() => setStyle(RenderStyle.FLAT_2D)}
                    disabled={disabled}
                    className={`w-full py-2 px-3 rounded text-xs font-bold transition-all text-left border ${
                        style === RenderStyle.FLAT_2D
                        ? 'bg-gray-700 border-gray-500 text-white'
                        : 'bg-gray-800 border-transparent text-gray-400'
                    }`}
                    >
                    Flat 2D Sprite
                    </button>
                    <button
                    onClick={() => setStyle(RenderStyle.PRE_RENDERED_3D)}
                    disabled={disabled}
                    className={`w-full py-2 px-3 rounded text-xs font-bold transition-all text-left border ${
                        style === RenderStyle.PRE_RENDERED_3D
                        ? 'bg-neon-green/10 border-neon-green text-neon-green'
                        : 'bg-gray-800 border-transparent text-gray-400'
                    }`}
                    >
                    3D Pre-Rendered (Clay/Cycles)
                    </button>
                </div>
            </div>

            {assetMode === 'STATIC' ? (
                <div className={`${model !== ModelType.NANO_BANANA_PRO ? 'opacity-40 pointer-events-none' : ''}`}>
                    <label className="block text-xs font-semibold text-neon-purple mb-2 uppercase tracking-wider">
                    Pro Resolution
                    </label>
                    <div className="flex gap-1">
                    {Object.values(ImageSize).map((size) => (
                        <button
                        key={size}
                        onClick={() => setImageSize(size)}
                        disabled={disabled}
                        className={`flex-1 px-2 py-1 rounded border text-xs font-bold transition-all ${
                            imageSize === size
                            ? 'bg-neon-purple/20 border-neon-purple text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-400'
                        }`}
                        >
                        {size}
                        </button>
                    ))}
                    </div>
                </div>
            ) : (
                <div className="animate-in fade-in">
                    <label className="block text-xs font-bold text-neon-green mb-2 uppercase tracking-wider">
                        Select Cycle / Action
                    </label>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                        {animationActions.map(a => (
                            <button
                                key={a.id}
                                onClick={() => setAnimAction(a.id)}
                                disabled={disabled}
                                className={`px-2 py-3 text-[10px] uppercase font-bold rounded border transition-all text-center leading-tight ${
                                    animAction === a.id 
                                    ? 'bg-neon-green/20 border-neon-green text-white shadow-[0_0_10px_rgba(0,255,0,0.2)] scale-[1.02]'
                                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                                }`}
                            >
                                {a.label}
                            </button>
                        ))}
                    </div>
                    {/* BATCH BUTTON */}
                    <button
                        onClick={onGenerateAll}
                        disabled={disabled}
                        className="w-full py-3 bg-neon-green text-black font-extrabold uppercase text-xs tracking-wider rounded hover:bg-white transition-colors shadow-[0_0_15px_rgba(0,255,0,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        ⚡ Generate All Cycles
                    </button>
                </div>
            )}
            </div>

            {/* Aspect Ratio */}
            <div>
                <label className="block text-xs font-semibold text-neon-green mb-2 uppercase tracking-wider">
                    3. Dimensions
                </label>
                <select 
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    disabled={disabled}
                    className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md px-3 py-2 focus:outline-none focus:border-neon-green text-sm"
                >
                    <option value="1:1">1:1 (Square)</option>
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                    <option value="4:3">4:3 (Classic)</option>
                </select>

                {setAutoPbr && (
                    <div className="mt-4 pt-3 border-t border-gray-700/50">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <div className="relative">
                                <input 
                                    type="checkbox" 
                                    checked={autoPbr}
                                    onChange={(e) => setAutoPbr(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-8 h-4 bg-gray-700 rounded-full peer-checked:bg-neon-blue transition-colors"></div>
                                <div className="absolute left-1 top-1 w-2 h-2 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                            </div>
                            <span className="text-[10px] font-bold text-gray-400 group-hover:text-white uppercase tracking-wide">
                                Auto-Generate PBR Maps
                            </span>
                        </label>
                    </div>
                )}
            </div>
        </div>
      ) : (
        // VIDEO SETTINGS
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
             <div>
                <label className="block text-xs font-semibold text-neon-purple mb-2 uppercase tracking-wider">
                    1. Video Engine
                </label>
                <div className="space-y-2">
                    <button
                        onClick={() => setVideoModel(VideoModel.VEO_FAST)}
                        className={`w-full text-left px-3 py-2 rounded-md border transition-all ${
                            videoModel === VideoModel.VEO_FAST
                            ? 'bg-neon-green/10 border-neon-green text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-400'
                        }`}
                    >
                         <div className="font-bold text-xs">Veo 3.1 (Fast)</div>
                         <div className="text-[9px] opacity-70">Google Native • Optimized for Speed</div>
                    </button>
                    <button
                        onClick={() => setVideoModel(VideoModel.VEO_HQ)}
                        className={`w-full text-left px-3 py-2 rounded-md border transition-all ${
                            videoModel === VideoModel.VEO_HQ
                            ? 'bg-neon-green/10 border-neon-green text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-400'
                        }`}
                    >
                         <div className="font-bold text-xs">Veo 3.1 (HQ)</div>
                         <div className="text-[9px] opacity-70">Google Native • High Fidelity</div>
                    </button>
                     <button
                        onClick={() => setVideoModel(VideoModel.OPEN_ROUTER)}
                        className={`w-full text-left px-3 py-2 rounded-md border transition-all ${
                            videoModel === VideoModel.OPEN_ROUTER
                            ? 'bg-orange-500/10 border-orange-500 text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-400'
                        }`}
                    >
                         <div className="font-bold text-xs">OpenRouter (Custom)</div>
                         <div className="text-[9px] opacity-70">External Provider • Bring your own Key</div>
                    </button>
                </div>
             </div>

             <div className="space-y-4">
                <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
                        2. Output Format
                    </label>
                    <select 
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value)}
                        disabled={disabled}
                        className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md px-3 py-2 text-sm focus:border-neon-green outline-none"
                    >
                        <option value="16:9">16:9 (Landscape Cutscene)</option>
                        <option value="9:16">9:16 (Mobile/Vertical)</option>
                    </select>
                </div>

                {videoModel === VideoModel.OPEN_ROUTER && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <label className="block text-xs font-semibold text-orange-400 mb-1 uppercase tracking-wider">
                            OpenRouter Configuration
                        </label>
                        <input 
                            type="password"
                            placeholder="sk-or-v1-..."
                            value={openRouterKey}
                            onChange={(e) => setOpenRouterKey(e.target.value)}
                            className="w-full bg-gray-950 border border-orange-500/30 rounded px-3 py-1 text-xs text-white mb-2 focus:border-orange-500 outline-none"
                        />
                         <input 
                            type="text"
                            placeholder="Model ID (e.g. luma/ray-2)"
                            value={openRouterModel}
                            onChange={(e) => setOpenRouterModel(e.target.value)}
                            className="w-full bg-gray-950 border border-orange-500/30 rounded px-3 py-1 text-xs text-white focus:border-orange-500 outline-none"
                        />
                    </div>
                )}
             </div>
        </div>
      )}

      {/* Advanced / Bleeding Edge Toggle */}
      <div className="mb-4">
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white uppercase tracking-wider transition-colors"
          >
              <div className={`w-3 h-3 border border-current rounded-sm flex items-center justify-center ${showAdvanced ? 'bg-neon-blue border-neon-blue' : ''}`}>
                  {showAdvanced && <div className="w-1.5 h-1.5 bg-black"></div>}
              </div>
              Enable Deep Options (Bleeding Edge)
          </button>
      </div>

      {/* Advanced Configuration Panel */}
      {showAdvanced && (
          <div className="bg-black/40 border border-gray-700 rounded-lg p-4 mb-4 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-2 fade-in">
              <div className="space-y-3">
                  <div>
                      <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-1">
                          <span>Temperature</span>
                          <span className="text-neon-blue">{advancedConfig.temperature}</span>
                      </label>
                      <input 
                          type="range" min="0" max="2" step="0.1" 
                          value={advancedConfig.temperature}
                          onChange={(e) => handleAdvancedChange('temperature', parseFloat(e.target.value))}
                          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-blue"
                      />
                  </div>
                  <div>
                      <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-1">
                          <span>Top P</span>
                          <span className="text-neon-purple">{advancedConfig.topP}</span>
                      </label>
                      <input 
                          type="range" min="0" max="1" step="0.05" 
                          value={advancedConfig.topP}
                          onChange={(e) => handleAdvancedChange('topP', parseFloat(e.target.value))}
                          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-purple"
                      />
                  </div>
                  <div>
                      <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-1">
                          <span>Top K</span>
                          <span className="text-neon-green">{advancedConfig.topK}</span>
                      </label>
                      <input 
                          type="range" min="1" max="100" step="1" 
                          value={advancedConfig.topK}
                          onChange={(e) => handleAdvancedChange('topK', parseInt(e.target.value))}
                          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-green"
                      />
                  </div>
              </div>
              
              <div className="space-y-3">
                   <div>
                      <label className="flex items-center justify-between text-[10px] uppercase font-bold text-gray-500 mb-1">
                          <span>SEED LOCK / DNA</span>
                          <div className="flex gap-2">
                             {/* Unlock/Lock Toggle */}
                             <button 
                                onClick={() => handleAdvancedChange('seed', advancedConfig.seed === 0 ? 12345 : 0)}
                                className={`text-[9px] px-1.5 py-0.5 rounded border ${advancedConfig.seed !== 0 ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                             >
                                 {advancedConfig.seed !== 0 ? 'LOCKED 🔒' : 'RANDOM 🎲'}
                             </button>
                          </div>
                      </label>
                      
                      {advancedConfig.seed !== 0 ? (
                           <div className="flex gap-1">
                                <input 
                                    type="number" 
                                    value={advancedConfig.seed}
                                    onChange={(e) => handleAdvancedChange('seed', parseInt(e.target.value))}
                                    className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-white font-mono focus:border-neon-blue outline-none"
                                />
                                <button
                                    onClick={() => handleAdvancedChange('seed', Math.floor(Math.random() * 9999999))}
                                    className="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded px-2 text-gray-400"
                                    title="Roll new seed"
                                >
                                    🎲
                                </button>
                           </div>
                      ) : (
                          <div className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-2 py-1 text-xs text-gray-500 font-mono italic">
                              Auto-Randomize (Click Lock to fix)
                          </div>
                      )}
                  </div>
                  <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">
                          System Instruction (Override)
                      </label>
                      <textarea 
                          rows={2}
                          value={advancedConfig.systemInstruction}
                          onChange={(e) => handleAdvancedChange('systemInstruction', e.target.value)}
                          placeholder="e.g. You are a professional pixel artist..."
                          className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-white font-mono focus:border-neon-blue outline-none resize-none"
                      />
                  </div>
              </div>
          </div>
      )}

      {/* Quick Keywords */}
      <div className="border-t border-gray-800 pt-3">
        <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
          Quick Style Injection
        </label>
        <div className="flex flex-wrap gap-2">
          {quickStyles.map((s) => (
             <button
                key={s.label}
                onClick={() => onStyleSelect(s.value)}
                disabled={disabled}
                className="px-3 py-1 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full text-xs text-gray-300 transition-colors hover:border-neon-blue"
             >
                {s.label}
             </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;