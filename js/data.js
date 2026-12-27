(function () {
  var NAV_LINKS = [
    { id: 'overview', label: 'Overview' },
    { id: 'design', label: 'Design' },
    { id: 'display', label: 'Display' },
    { id: 'camera', label: 'Camera' },
    { id: 'performance', label: 'Performance' },
    { id: 'specifications', label: 'Specifications' }
  ];

  var FINISH_OPTIONS = [
    {
      id: 'obsidian',
      name: 'Obsidian Black',
      subtitle: 'PVD Matte Titanium',
      description: 'Vapor-deposited dark graphite titanium fused to micro-blasted obsidian ceramic glass that absorbs ambient glare.',
      swatchHex: '#151820',
      swatchRingHex: '#4B5565',
      frameHex: 0x1b2029,
      backGlassHex: 0x0b0d13,
      plateauHex: 0x141821,
      accentHex: '#22D3EE',
      rimLightHex: 0x22d3ee,
      screenAccentHex: '#22D3EE',
      metalness: 0.92,
      roughness: 0.24
    },
    {
      id: 'titanium',
      name: 'Titanium Silver',
      subtitle: 'Raw Brushed Grade-5',
      description: 'Linear-brushed aerospace titanium with a frosted satin silver glass back that catches crisp studio highlights along every chamfer.',
      swatchHex: '#B8C0CE',
      swatchRingHex: '#E4E8EF',
      frameHex: 0xc2cad6,
      backGlassHex: 0x8e98a8,
      plateauHex: 0x9aa4b4,
      accentHex: '#E2E8F0',
      rimLightHex: 0xdbeafe,
      screenAccentHex: '#93C5FD',
      metalness: 0.96,
      roughness: 0.18
    },
    {
      id: 'aurora',
      name: 'Aurora Blue',
      subtitle: 'Anodized Deep Cobalt',
      description: 'Optical-layer anodized blue titanium paired with a deep midnight-cyan satin glass finish that shifts subtly across viewing angles.',
      swatchHex: '#14334C',
      swatchRingHex: '#38BDF8',
      frameHex: 0x1a4162,
      backGlassHex: 0x0b2238,
      plateauHex: 0x12324d,
      accentHex: '#38BDF8',
      rimLightHex: 0x38bdf8,
      screenAccentHex: '#38BDF8',
      metalness: 0.94,
      roughness: 0.2
    }
  ];

  var DESIGN_ANGLES = [
    {
      id: 'front',
      label: 'Front',
      headline: 'Zero-Edge Symmetry',
      metric: '1.08 mm Micro-Bezel',
      description: 'Uniform perimeter borders wrap a 6.82-inch zero-curvature Micro-OLED slab laminated directly beneath Ceramic Shield X glass.',
      rotation: { x: 0.04, y: 0.08, z: 0 },
      cameraZ: 6.6
    },
    {
      id: 'back',
      label: 'Back',
      headline: 'Micro-Etched Monolith',
      metric: '0.4 um Matte Texture',
      description: 'A single sheet of chemically strengthened satin glass milled seamlessly around the optical plateau for an uninterrupted tactile back.',
      rotation: { x: 0.06, y: Math.PI + 0.14, z: 0 },
      cameraZ: 6.6
    },
    {
      id: 'profile',
      label: 'Side Profile',
      headline: 'Blade-Thin Architecture',
      metric: '7.4 mm Chassis',
      description: 'An ultra-dense stacked motherboard and vapor chamber allow a remarkably slim silhouette without sacrificing thermal headroom.',
      rotation: { x: 0.02, y: Math.PI * 0.48, z: 0 },
      cameraZ: 6.2
    },
    {
      id: 'camera',
      label: 'Camera Module',
      headline: 'CNC Optical Plateau',
      metric: 'Sapphire Crystal Rings',
      description: 'Machined from solid Grade-5 titanium billet, each lens barrel houses anti-reflective sapphire optics and precision LiDAR depth mapping.',
      rotation: { x: -0.22, y: Math.PI - 0.36, z: 0.05 },
      cameraZ: 5.5
    },
    {
      id: 'frame',
      label: 'Titanium Frame',
      headline: 'Aerospace Unibody',
      metric: '198 g Balanced Mass',
      description: 'Micro-chamfered 45-degree rails transition smoothly into solid-state tactile controls and an anodized Precision Action trigger.',
      rotation: { x: 0.28, y: -0.68, z: -0.06 },
      cameraZ: 6.0
    }
  ];

  var DISPLAY_MODES = [
    {
      id: 'hdr',
      label: 'Pro HDR',
      gamut: '100% DCI-P3 · 12-Bit',
      refreshRate: '1–144 Hz LTPO',
      peakNits: 4200,
      contrastLabel: '5,000,000 : 1',
      description: 'Dual-stack tandem Micro-OLED diodes push 4,200 nits of localized specular brightness while preserving true zero-nit obsidian blacks.',
      filterCss: 'contrast(1.12) saturate(1.18)'
    },
    {
      id: 'motion',
      label: 'Adaptive 144Hz',
      gamut: '480 Hz Touch Sampling',
      refreshRate: '144 Hz Locked',
      peakNits: 3600,
      contrastLabel: '0.1 ms Response',
      description: 'Variable refresh scales effortlessly from 1 Hz always-on efficiency up to 144 Hz fluid motion for cinema-grade panning and zero ghosting.',
      filterCss: 'contrast(1.06) saturate(1.06)'
    },
    {
      id: 'cinema',
      label: 'Reference Cinema',
      gamut: 'Delta E < 0.4 Calibrated',
      refreshRate: '24 / 48 / 120 Hz',
      peakNits: 2800,
      contrastLabel: 'Dolby Vision IQ',
      description: 'Individually factory-calibrated at the wafer level for reference color accuracy in dark grading suites and bright outdoor sunlight alike.',
      filterCss: 'contrast(1.04) saturate(0.95)'
    }
  ];

  var CAMERA_LENSES = [
    {
      id: 'wide',
      label: '200MP Wide',
      shortName: '24mm Main',
      focalLength: '24 mm',
      aperture: 'f/1.4',
      megapixels: '200 MP',
      sensor: '1.0-inch Stacked Photon Sensor',
      bladeOpenness: 0.92,
      imageSrc: './css/camera_night_architecture.jpg',
      imageAlt: 'Nocturnal architectural photograph captured on the 200MP wide lens',
      shotCaption: 'Obsidian Pavilion at Twilight',
      shotExif: '24mm · f/1.4 · 1/12s · ISO 100 · 14-Bit RAW',
      description: 'Variable 8-element glass lens with a 1-inch stacked sensor captures clean shadow tonality and architectural edge detail in near darkness.'
    },
    {
      id: 'periscope',
      label: '50MP Periscope',
      shortName: '120mm Telephoto',
      focalLength: '120 mm',
      aperture: 'f/2.2',
      megapixels: '50 MP',
      sensor: '5x Optical Folded Prism · OIS',
      bladeOpenness: 0.62,
      imageSrc: './css/camera_periscope_mountain.jpg',
      imageAlt: 'Compressed telephoto photograph of alpine peaks at blue hour',
      shotCaption: 'Volcanic Ridge at Blue Hour',
      shotExif: '120mm · f/2.2 · 1/250s · ISO 160 · 5x Optical',
      description: 'Floating dual-prism optical stabilization compresses distant alpine horizons with crisp contrast and zero digital watercolor artifacts.'
    },
    {
      id: 'ultrawide',
      label: '48MP Ultra-Wide',
      shortName: '13mm Horizon',
      focalLength: '13 mm',
      aperture: 'f/1.8',
      megapixels: '48 MP',
      sensor: '126 deg Freeform Aspherical Lens',
      bladeOpenness: 0.78,
      imageSrc: './css/camera_ultrawide_canyon.jpg',
      imageAlt: 'Ultra-wide coastal basalt cave vista looking out at Nordic ocean',
      shotCaption: 'Basalt Sea Cavern Vista',
      shotExif: '13mm · f/1.8 · 1/60s · ISO 80 · Freeform Optical',
      description: 'Custom freeform aspherical optics eliminate edge distortion across a sweeping 126-degree field of view from foreground stone to horizon.'
    },
    {
      id: 'macro',
      label: '48MP Tele-Macro',
      shortName: '48mm Close-Focus',
      focalLength: '48 mm',
      aperture: 'f/2.0',
      megapixels: '48 MP',
      sensor: '2.5 cm Floating Focus Group',
      bladeOpenness: 0.7,
      imageSrc: './css/camera_macro_watch.jpg',
      imageAlt: 'Extreme macro study of brushed titanium gears and sapphire prism',
      shotCaption: 'Titanium Calibre Refraction',
      shotExif: '48mm · f/2.0 · 1/400s · ISO 64 · 2.5cm Focus',
      description: 'Internal floating lens elements focus down to 2.5 centimeters while maintaining flattering telephoto working distance and creamy bokeh.'
    }
  ];

  var PERFORMANCE_METRICS = [
    { id: 'cpu', label: '10-Core CPU Throughput', value: '+42%', percent: 94, detail: '4.35 GHz Prime Silicon · 2nm GAA' },
    { id: 'gpu', label: 'Hardware Ray Tracing', value: '2.4x', percent: 91, detail: '16-Core Photon GPU · Mesh Shading' },
    { id: 'npu', label: 'On-Device Neural Engine', value: '128 TOPS', percent: 97, detail: 'Dedicated Transformer Matrix Co-Processor' },
    { id: 'thermal', label: 'Sustained Efficiency', value: '-31% W', percent: 88, detail: '6,400 mm2 Graphene-Copper Vapor Chamber' }
  ];

  var STORAGE_OPTIONS = [
    { id: '256gb', label: '256 GB', price: 1199 },
    { id: '512gb', label: '512 GB', price: 1349 },
    { id: '1tb', label: '1 TB', price: 1549 }
  ];

  var TECHNICAL_SPECS = [
    {
      category: 'Display',
      items: [
        { label: 'Panel', value: '6.82" Tandem Micro-OLED LTPO' },
        { label: 'Resolution', value: '3200 x 1440 px · 516 PPI' },
        { label: 'Refresh Rate', value: '1–144 Hz Adaptive · 480 Hz Touch' },
        { label: 'Peak Luminance', value: '4,200 nits HDR · 12-Bit Color' }
      ]
    },
    {
      category: 'Camera System',
      items: [
        { label: 'Main Wide', value: '200 MP · 24mm f/1.4 · 1" Stacked' },
        { label: 'Periscope Tele', value: '50 MP · 120mm f/2.2 · 5x Optical' },
        { label: 'Ultra-Wide', value: '48 MP · 13mm f/1.8 · 126 deg FoV' },
        { label: 'Video Capture', value: '8K 60fps Log · 4K 120fps ProRAW' }
      ]
    },
    {
      category: 'Processor & Memory',
      items: [
        { label: 'Chipset', value: 'VANTA V1 Quantum Neural (2nm GAA)' },
        { label: 'CPU / GPU', value: '10-Core 4.35 GHz · 16-Core Photon' },
        { label: 'RAM', value: '16 GB / 24 GB LPDDR5X Ultra' },
        { label: 'Storage', value: '256 GB / 512 GB / 1 TB UFS 4.1' }
      ]
    },
    {
      category: 'Battery & Charging',
      items: [
        { label: 'Capacity', value: '5,800 mAh Silicon-Carbon Solid-State' },
        { label: 'Wired Charging', value: '150W HyperCharge (0–80% in 14 min)' },
        { label: 'Wireless', value: '65W Magnetic Induction · 15W Reverse' },
        { label: 'Longevity', value: '1,600 Cycles at >= 85% Health' }
      ]
    },
    {
      category: 'Dimensions & Build',
      items: [
        { label: 'Materials', value: 'Grade-5 Titanium · Ceramic Shield X' },
        { label: 'Size', value: '161.4 x 75.8 x 7.4 mm' },
        { label: 'Weight', value: '198 g Balanced Center of Mass' },
        { label: 'Protection', value: 'IP69K Dust & Submersion Sealed' }
      ]
    },
    {
      category: 'Operating System',
      items: [
        { label: 'Platform', value: 'VANTA OS 2 (Zero-Bloat Kernel)' },
        { label: 'Connectivity', value: 'Wi-Fi 7 · 5G mmWave · Satellite SOS' },
        { label: 'Security', value: '3D Ultrasonic + Hardware Enclave' },
        { label: 'Updates', value: '7 Years OS & Security Guarantee' }
      ]
    }
  ];

  function computeChargingTelemetry(rawPercent) {
    var percent = Math.max(0, Math.min(100, Math.round(rawPercent)));
    if (percent >= 100) {
      return { percent: 100, wattage: 0, etaMinutes: 0, stageLabel: 'Fully Charged · Longevity Guard Active' };
    }
    if (percent < 50) {
      return {
        percent: percent,
        wattage: 150,
        etaMinutes: Math.max(1, Math.round((50 - percent) * 0.14 + 15.6)),
        stageLabel: '150W Peak HyperCharge'
      };
    }
    if (percent < 80) {
      var t = (percent - 50) / 30;
      return {
        percent: percent,
        wattage: Math.round(145 - t * 65),
        etaMinutes: Math.max(1, Math.round((80 - percent) * 0.22 + 9)),
        stageLabel: 'Thermal-Balanced Fast Charge'
      };
    }
    var t2 = (percent - 80) / 20;
    return {
      percent: percent,
      wattage: Math.round(72 - t2 * 50),
      etaMinutes: Math.max(1, Math.round((100 - percent) * 0.45)),
      stageLabel: 'Cell Longevity Trickle Taper'
    };
  }

  function validatePreorder(input) {
    var errors = {};
    if (!input.fullName || input.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!input.acknowledgedDemo) {
      errors.acknowledgedDemo = 'Please confirm you understand this is a product launch demonstration.';
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function generateRefCode(email, finish, storage) {
    var seed = email.trim().toLowerCase() + '|' + finish + '|' + storage;
    var hash = 2166136261;
    for (var i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return 'VNT-X1-' + (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  }

  window.VANTA_DATA = {
    NAV_LINKS: NAV_LINKS,
    FINISH_OPTIONS: FINISH_OPTIONS,
    DESIGN_ANGLES: DESIGN_ANGLES,
    DISPLAY_MODES: DISPLAY_MODES,
    DISPLAY_IMAGE_SRC: './css/display_oled_nebula.jpg',
    CAMERA_LENSES: CAMERA_LENSES,
    PERFORMANCE_METRICS: PERFORMANCE_METRICS,
    STORAGE_OPTIONS: STORAGE_OPTIONS,
    TECHNICAL_SPECS: TECHNICAL_SPECS,
    computeChargingTelemetry: computeChargingTelemetry,
    validatePreorder: validatePreorder,
    generateRefCode: generateRefCode
  };
})();
