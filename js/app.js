(function () {
  var React = window.React;
  var ReactDOM = window.ReactDOM;
  var DATA = window.VANTA_DATA;
  var Phone3D = window.VANTA_PHONE_3D;
  if (!React || !ReactDOM || !DATA) return;

  var e = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function App() {
    var finishState = useState('obsidian');
    var finishId = finishState[0];
    var setFinishId = finishState[1];

    var activeNavState = useState('overview');
    var activeNav = activeNavState[0];
    var setActiveNav = activeNavState[1];

    var scrollPctState = useState(0);
    var scrollPct = scrollPctState[0];
    var setScrollPct = scrollPctState[1];

    var scrolledState = useState(false);
    var scrolled = scrolledState[0];
    var setScrolled = scrolledState[1];

    var mobileMenuState = useState(false);
    var mobileOpen = mobileMenuState[0];
    var setMobileOpen = mobileMenuState[1];

    var angleState = useState('back');
    var angleId = angleState[0];
    var setAngleId = angleState[1];

    var displayModeState = useState('hdr');
    var displayModeId = displayModeState[0];
    var setDisplayModeId = displayModeState[1];

    var lumState = useState(88);
    var lumPct = lumState[0];
    var setLumPct = lumState[1];

    var lensState = useState('wide');
    var lensId = lensState[0];
    var setLensId = lensState[1];

    var chargeState = useState(28);
    var chargeLevel = chargeState[0];
    var setChargeLevel = chargeState[1];

    var chargingState = useState(false);
    var isCharging = chargingState[0];
    var setIsCharging = chargingState[1];

    var nameState = useState('');
    var fullName = nameState[0];
    var setFullName = nameState[1];

    var emailState = useState('');
    var email = emailState[0];
    var setEmail = emailState[1];

    var storageState = useState('512gb');
    var storageId = storageState[0];
    var setStorageId = storageState[1];

    var ackState = useState(false);
    var ackDemo = ackState[0];
    var setAckDemo = ackState[1];

    var errState = useState({});
    var formErrors = errState[0];
    var setFormErrors = errState[1];

    var refCodeState = useState(null);
    var submittedRef = refCodeState[0];
    var setSubmittedRef = refCodeState[1];

    var skipLoader = window.location.search.indexOf('autostart=1') !== -1 ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var loaderState = useState(skipLoader ? 'done' : 'visible');
    var loaderPhase = loaderState[0];
    var setLoaderPhase = loaderState[1];

    var glowRef = useRef(null);

    var activeFinish = DATA.FINISH_OPTIONS.find(function (f) { return f.id === finishId; }) || DATA.FINISH_OPTIONS[0];
    var activeAngle = DATA.DESIGN_ANGLES.find(function (a) { return a.id === angleId; }) || DATA.DESIGN_ANGLES[1];
    var activeDisplay = DATA.DISPLAY_MODES.find(function (m) { return m.id === displayModeId; }) || DATA.DISPLAY_MODES[0];
    var activeLens = DATA.CAMERA_LENSES.find(function (l) { return l.id === lensId; }) || DATA.CAMERA_LENSES[0];
    var selectedStorage = DATA.STORAGE_OPTIONS.find(function (s) { return s.id === storageId; }) || DATA.STORAGE_OPTIONS[1];
    var chargeTelemetry = DATA.computeChargingTelemetry(chargeLevel);

    useEffect(function () {
      if (skipLoader) return;
      var t1 = setTimeout(function () { setLoaderPhase('fading'); }, 900);
      var t2 = setTimeout(function () { setLoaderPhase('done'); }, 1300);
      return function () { clearTimeout(t1); clearTimeout(t2); };
    }, []);

    useEffect(function () {
      function onScroll() {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        setScrollPct(docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0);
        setScrolled(window.scrollY > 24);
        var current = 'overview';
        DATA.NAV_LINKS.forEach(function (link) {
          var el = document.getElementById(link.id);
          if (el && window.scrollY + 220 >= el.offsetTop) current = link.id;
        });
        setActiveNav(current);
      }
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return function () { window.removeEventListener('scroll', onScroll); };
    }, []);

    useEffect(function () {
      function onMove(ev) {
        if (!glowRef.current) return;
        glowRef.current.style.transform = 'translate3d(' + (ev.clientX - 180) + 'px,' + (ev.clientY - 180) + 'px,0)';
        glowRef.current.style.opacity = '1';
      }
      window.addEventListener('pointermove', onMove, { passive: true });
      return function () { window.removeEventListener('pointermove', onMove); };
    }, []);

    useEffect(function () {
      if (!isCharging) return;
      if (chargeLevel >= 100) {
        setIsCharging(false);
        return;
      }
      var t = setTimeout(function () {
        setChargeLevel(function (prev) { return Math.min(100, prev + 2); });
      }, chargeLevel < 50 ? 110 : 160);
      return function () { clearTimeout(t); };
    }, [isCharging, chargeLevel]);

    useEffect(function () {
      if (window.gsap && window.ScrollTrigger && loaderPhase === 'done') {
        try {
          window.gsap.registerPlugin(window.ScrollTrigger);
          var sections = document.querySelectorAll('.reveal-section');
          sections.forEach(function (sec) {
            window.gsap.fromTo(
              sec,
              { opacity: 0.88, y: 20 },
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                ease: 'power2.out',
                scrollTrigger: { trigger: sec, start: 'top 88%', once: true }
              }
            );
          });
        } catch (err) {
          // Graceful fallback if GSAP is unavailable
        }
      }
    }, [loaderPhase]);

    function handlePreorderSubmit(ev) {
      ev.preventDefault();
      var res = DATA.validatePreorder({
        fullName: fullName,
        email: email,
        acknowledgedDemo: ackDemo
      });
      if (!res.valid) {
        setFormErrors(res.errors);
        setSubmittedRef(null);
        return;
      }
      setFormErrors({});
      setSubmittedRef(DATA.generateRefCode(email, finishId, storageId));
    }

    var effectiveNits = Math.round((activeDisplay.peakNits * lumPct) / 100);
    var brightnessVal = (0.65 + (lumPct / 100) * 0.45).toFixed(2);
    var ringCirc = 2 * Math.PI * 86;
    var ringOffset = ringCirc * (1 - chargeTelemetry.percent / 100);
    var irisRadius = 18 + activeLens.bladeOpenness * 28;
    var irisRot = (1 - activeLens.bladeOpenness) * 42;

    return e(
      'div',
      { style: { position: 'relative', minHeight: '100vh' } },
      e('div', { className: 'vanta-grain', 'aria-hidden': 'true' }),
      e('div', {
        ref: glowRef,
        className: 'cursor-glow',
        'aria-hidden': 'true',
        style: {
          background: 'radial-gradient(circle, ' + activeFinish.accentHex + '18 0%, rgba(5,6,8,0) 68%)'
        }
      }),

      loaderPhase !== 'done'
        ? e(
            'div',
            { className: 'loader-screen' + (loaderPhase === 'fading' ? ' fading' : '') },
            e('div', { className: 'loader-wordmark' }, 'VANTA'),
            e('div', { className: 'loader-bar-track' }, e('div', { className: 'loader-bar-fill' }))
          )
        : null,

      // Top Navigation
      e(
        'header',
        { className: 'navbar' + (scrolled ? ' scrolled' : '') },
        e('div', {
          className: 'scroll-progress',
          style: { transform: 'scaleX(' + scrollPct + ')' }
        }),
        e(
          'div',
          { className: 'container nav-inner' },
          e(
            'a',
            {
              href: '#overview',
              className: 'brand-mark',
              onClick: function (ev) { ev.preventDefault(); scrollToId('overview'); }
            },
            'VANTA'
          ),
          e(
            'nav',
            { className: 'nav-links', 'aria-label': 'Primary navigation' },
            DATA.NAV_LINKS.map(function (item) {
              return e(
                'a',
                {
                  key: item.id,
                  href: '#' + item.id,
                  className: 'nav-link' + (activeNav === item.id ? ' active' : ''),
                  onClick: function (ev) { ev.preventDefault(); scrollToId(item.id); }
                },
                item.label
              );
            })
          ),
          e(
            'div',
            { className: 'nav-actions' },
            e(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary-sm nav-cta-desktop',
                onClick: function () { scrollToId('preorder-form'); }
              },
              'Pre-Order'
            ),
            e(
              'button',
              {
                type: 'button',
                className: 'mobile-menu-btn',
                'aria-label': mobileOpen ? 'Close navigation menu' : 'Open navigation menu',
                'aria-expanded': mobileOpen,
                onClick: function () { setMobileOpen(!mobileOpen); }
              },
              mobileOpen ? '×' : '≡'
            )
          )
        ),
        e(
          'div',
          { className: 'mobile-drawer' + (mobileOpen ? ' open' : '') },
          e(
            'nav',
            { className: 'mobile-drawer-inner', 'aria-label': 'Mobile navigation' },
            DATA.NAV_LINKS.map(function (item) {
              return e(
                'a',
                {
                  key: item.id,
                  href: '#' + item.id,
                  className: 'mobile-nav-link' + (activeNav === item.id ? ' active' : ''),
                  onClick: function (ev) {
                    ev.preventDefault();
                    setMobileOpen(false);
                    scrollToId(item.id);
                  }
                },
                item.label
              );
            }),
            e(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                style: { marginTop: '14px', width: '100%' },
                onClick: function () { setMobileOpen(false); scrollToId('preorder-form'); }
              },
              'Reserve VANTA X1'
            )
          )
        )
      ),

      e(
        'main',
        null,
        // 1. HERO
        e(
          'section',
          {
            id: 'overview',
            className: 'hero-section',
            style: {
              background: 'radial-gradient(circle at 68% 48%, ' + activeFinish.accentHex + '1F 0%, rgba(5,6,8,0) 68%)'
            }
          },
          e(
            'div',
            { className: 'container hero-grid' },
            e(
              'div',
              null,
              e('p', { className: 'kicker', style: { color: '#9BA4B5' } }, 'VANTA X1 Flagship · Grade-5 Titanium'),
              e('h1', { className: 'hero-title' }, 'BEYOND', e('br'), e('span', { className: 'silver-text' }, "WHAT'S NEXT.")),
              e(
                'p',
                { className: 'section-lead' },
                'Introducing VANTA X1. Sculpted from aerospace titanium around a 2nm quantum neural engine, a 200MP sapphire optical array, and a 4,200-nit tandem Micro-OLED canvas.'
              ),
              e(
                'div',
                { className: 'hero-actions' },
                e('button', { type: 'button', className: 'btn btn-primary', onClick: function () { scrollToId('design'); } }, 'EXPLORE VANTA X1'),
                e('button', { type: 'button', className: 'btn btn-secondary', onClick: function () { scrollToId('camera'); } }, 'DISCOVER MORE')
              ),
              e(
                'div',
                { className: 'hero-meta-bar' },
                e('div', { className: 'hero-specs-inline mono' }, '200MP Sapphire  /  VANTA V1 2nm  /  150W HyperCharge'),
                e(
                  'div',
                  { className: 'swatch-row' },
                  e('span', { style: { fontSize: '12px', color: '#8D96A6' } }, activeFinish.name),
                  DATA.FINISH_OPTIONS.map(function (opt) {
                    return e('button', {
                      key: opt.id,
                      type: 'button',
                      className: 'swatch-btn' + (opt.id === activeFinish.id ? ' active' : ''),
                      style: { backgroundColor: opt.swatchHex },
                      'aria-label': 'Preview ' + opt.name,
                      onClick: function () { setFinishId(opt.id); }
                    });
                  })
                )
              )
            ),
            e(
              'div',
              { style: { textAlign: 'center' } },
              e(
                'div',
                { className: 'phone-stage-hero' },
                Phone3D ? e(Phone3D, { finish: activeFinish, pose: { x: 0.07, y: -0.34, z: 0.03, cameraZ: 6.7 }, autoFloat: true }) : null
              ),
              e('p', { className: 'mono', style: { fontSize: '12px', color: '#7C8698', marginTop: '8px' } }, 'Drag to inspect hardware · Move cursor for studio lighting')
            )
          ),
          e(
            'button',
            { type: 'button', className: 'scroll-cue', 'aria-label': 'Scroll to Design Story', onClick: function () { scrollToId('design'); } },
            e('span', { className: 'mono', style: { fontSize: '11px', letterSpacing: '0.2em' } }, 'SCROLL'),
            e('span', { className: 'scroll-cue-line' })
          )
        ),

        // 2. DESIGN STORY
        e(
          'section',
          { id: 'design', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container' },
            e('p', { className: 'kicker' }, '01. Industrial Architecture'),
            e('h2', { className: 'section-title' }, 'CRAFTED BEYOND PERFECTION.'),
            e('p', { className: 'section-lead' }, 'Every surface of VANTA X1 is CNC-milled from solid aerospace Grade-5 titanium and thermally bonded to satin ceramic glass.'),
            e(
              'div',
              { className: 'grid-2', style: { marginTop: '48px' } },
              e(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '28px' } },
                e(
                  'div',
                  { className: 'tabs-wrap', role: 'tablist' },
                  DATA.DESIGN_ANGLES.map(function (ang) {
                    return e(
                      'button',
                      {
                        key: ang.id,
                        type: 'button',
                        role: 'tab',
                        'aria-selected': ang.id === activeAngle.id,
                        className: 'tab-btn' + (ang.id === activeAngle.id ? ' active' : ''),
                        onClick: function () { setAngleId(ang.id); }
                      },
                      ang.label
                    );
                  })
                ),
                e(
                  'div',
                  { style: { borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '24px' } },
                  e('p', { className: 'mono', style: { fontSize: '12px', color: '#22D3EE' } }, activeAngle.metric),
                  e('h3', { style: { fontSize: '28px', marginTop: '8px', color: '#fff' } }, activeAngle.headline),
                  e('p', { style: { marginTop: '12px', color: '#9BA4B5', fontSize: '15px' } }, activeAngle.description)
                ),
                e(
                  'div',
                  { className: 'metrics-3' },
                  e('div', null, e('div', { className: 'mono', style: { fontSize: '20px', color: '#fff' } }, '7.4 mm'), e('div', { style: { fontSize: '12px', color: '#8D96A6' } }, 'Ultra-thin')),
                  e('div', null, e('div', { className: 'mono', style: { fontSize: '20px', color: '#fff' } }, '198 g'), e('div', { style: { fontSize: '12px', color: '#8D96A6' } }, 'Balanced')),
                  e('div', null, e('div', { className: 'mono', style: { fontSize: '20px', color: '#fff' } }, 'IP69K'), e('div', { style: { fontSize: '12px', color: '#8D96A6' } }, 'Sealed'))
                )
              ),
              e(
                'div',
                { className: 'card-panel', style: { height: '480px', position: 'relative' } },
                Phone3D
                  ? e(Phone3D, {
                      finish: activeFinish,
                      pose: {
                        x: activeAngle.rotation.x,
                        y: activeAngle.rotation.y,
                        z: activeAngle.rotation.z,
                        cameraZ: activeAngle.cameraZ
                      },
                      autoFloat: false
                    })
                  : null,
                e(
                  'div',
                  {
                    className: 'mono',
                    style: {
                      position: 'absolute',
                      bottom: '18px',
                      left: '24px',
                      right: '24px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: '#8D96A6',
                      pointerEvents: 'none'
                    }
                  },
                  e('span', null, activeAngle.label + ' View'),
                  e('span', null, activeFinish.name + ' · Drag to orbit')
                )
              )
            )
          )
        ),

        // 3. DISPLAY
        e(
          'section',
          { id: 'display', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container' },
            e('p', { className: 'kicker' }, '02. Tandem Micro-OLED'),
            e('h2', { className: 'section-title' }, 'Edge-to-edge luminance. Zero visual boundary.'),
            e(
              'div',
              { className: 'tabs-wrap', style: { marginTop: '24px' } },
              DATA.DISPLAY_MODES.map(function (m) {
                return e(
                  'button',
                  {
                    key: m.id,
                    type: 'button',
                    className: 'tab-btn' + (m.id === activeDisplay.id ? ' active' : ''),
                    onClick: function () { setDisplayModeId(m.id); }
                  },
                  m.label
                );
              })
            ),
            e(
              'div',
              { className: 'display-frame', style: { marginTop: '32px' } },
              e(
                'div',
                { className: 'display-screen' },
                e('img', {
                  src: DATA.DISPLAY_IMAGE_SRC,
                  alt: 'VANTA X1 6.82-inch Tandem Micro-OLED artwork',
                  style: { filter: activeDisplay.filterCss + ' brightness(' + brightnessVal + ')' }
                }),
                e('div', { className: 'media-scrim' }),
                e(
                  'div',
                  { className: 'media-caption' },
                  e(
                    'div',
                    { style: { maxWidth: '580px' } },
                    e('div', { className: 'mono', style: { fontSize: '12px', color: '#22D3EE' } }, activeDisplay.gamut + ' · ' + activeDisplay.refreshRate),
                    e('p', { style: { marginTop: '6px', color: '#E4E8EF', fontSize: '15px' } }, activeDisplay.description)
                  ),
                  e(
                    'div',
                    { style: { textAlign: 'right' } },
                    e('div', { className: 'mono', style: { fontSize: '28px', color: '#fff', fontWeight: 500 } }, effectiveNits.toLocaleString() + ' nits'),
                    e('div', { style: { fontSize: '12px', color: '#9BA4B5' } }, activeDisplay.contrastLabel)
                  )
                )
              )
            ),
            e(
              'div',
              {
                style: {
                  marginTop: '24px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px'
                }
              },
              e(
                'label',
                { className: 'mono', style: { display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: '#9BA4B5' } },
                'Peak Luminance',
                e('input', {
                  type: 'range',
                  min: 35,
                  max: 100,
                  value: lumPct,
                  onChange: function (ev) { setLumPct(Number(ev.target.value)); },
                  style: { width: '200px', accentColor: '#22D3EE' }
                }),
                e('span', { style: { color: '#fff' } }, lumPct + '%')
              ),
              e('div', { className: 'mono', style: { fontSize: '12px', color: '#8D96A6' } }, '6.82" LTPO  /  3200 x 1440 px  /  516 PPI  /  2880 Hz PWM')
            )
          )
        ),

        // 4. CAMERA
        e(
          'section',
          { id: 'camera', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container' },
            e(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px' } },
              e(
                'div',
                { style: { maxWidth: '720px' } },
                e('p', { className: 'kicker' }, '03. Sapphire Optical Array'),
                e('h2', { className: 'section-title' }, 'Cinema optics. Pocket geometry.'),
                e('p', { className: 'section-lead' }, 'Four custom-ground sapphire optical paths paired with a 1-inch stacked photon sensor resolve twilight architecture and compressed mountain peaks.')
              ),
              e(
                'div',
                { style: { display: 'flex', alignItems: 'center', gap: '18px' } },
                e(
                  'svg',
                  { viewBox: '0 0 200 200', style: { width: '96px', height: '96px' }, role: 'img', 'aria-label': 'Aperture ' + activeLens.aperture },
                  e('circle', { cx: 100, cy: 100, r: 90, fill: '#090C12', stroke: 'rgba(255,255,255,0.16)', strokeWidth: 1.5 }),
                  e('circle', {
                    cx: 100,
                    cy: 100,
                    r: irisRadius,
                    fill: '#04070D',
                    stroke: '#22D3EE',
                    strokeWidth: 1.6,
                    style: { transition: 'r 0.35s ease', transform: 'rotate(' + irisRot + 'deg)', transformOrigin: '100px 100px' }
                  }),
                  e('text', { x: 100, y: 105, textAnchor: 'middle', fill: '#E4E8EF', fontSize: 13, fontFamily: 'monospace' }, activeLens.aperture)
                ),
                e(
                  'div',
                  { className: 'mono', style: { fontSize: '12px' } },
                  e('div', { style: { color: '#fff', fontSize: '14px' } }, activeLens.megapixels),
                  e('div', { style: { color: '#22D3EE', marginTop: '4px' } }, activeLens.focalLength + ' Equivalent'),
                  e('div', { style: { color: '#8D96A6', marginTop: '4px' } }, activeLens.sensor)
                )
              )
            ),
            e(
              'div',
              { className: 'lens-grid', role: 'tablist' },
              DATA.CAMERA_LENSES.map(function (lens) {
                return e(
                  'button',
                  {
                    key: lens.id,
                    type: 'button',
                    role: 'tab',
                    'aria-selected': lens.id === activeLens.id,
                    className: 'lens-card' + (lens.id === activeLens.id ? ' active' : ''),
                    onClick: function () { setLensId(lens.id); }
                  },
                  e(
                    'div',
                    { style: { display: 'flex', justifyContent: 'space-between', gap: '8px' } },
                    e('span', { style: { fontWeight: 600, color: '#fff', fontSize: '14px' } }, lens.label),
                    e('span', { className: 'mono', style: { fontSize: '12px', color: lens.id === activeLens.id ? '#22D3EE' : '#8D96A6' } }, lens.focalLength)
                  ),
                  e('div', { style: { fontSize: '12px', color: '#8D96A6', marginTop: '4px' } }, lens.shortName)
                );
              })
            ),
            e(
              'div',
              { className: 'card-panel', style: { marginTop: '24px', position: 'relative' } },
              e(
                'div',
                { style: { position: 'relative', aspectRatio: '16 / 9', maxHeight: '580px', width: '100%' } },
                e('img', {
                  src: activeLens.imageSrc,
                  alt: activeLens.imageAlt,
                  style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
                }),
                e('div', { className: 'media-scrim' }),
                e(
                  'div',
                  { className: 'media-caption' },
                  e(
                    'div',
                    { style: { maxWidth: '640px' } },
                    e('div', { className: 'mono', style: { fontSize: '12px', color: '#22D3EE' } }, 'Shot on VANTA X1 · ' + activeLens.shotExif),
                    e('h3', { style: { fontSize: '28px', color: '#fff', marginTop: '8px' } }, activeLens.shotCaption),
                    e('p', { style: { fontSize: '15px', color: '#CBD5E1', marginTop: '8px' } }, activeLens.description)
                  )
                )
              )
            )
          )
        ),

        // 5. PERFORMANCE
        e(
          'section',
          { id: 'performance', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container' },
            e('p', { className: 'kicker' }, '04. VANTA V1 Silicon'),
            e('h2', { className: 'section-title' }, '2-nanometer velocity. Whisper-cool poise.'),
            e('p', { className: 'section-lead' }, 'Engineered on a 2nm gate-all-around process, the VANTA V1 Quantum Neural chipset pairs 36 billion transistors with a graphene-copper vapor chamber.'),
            e(
              'div',
              { className: 'perf-grid', style: { marginTop: '44px' } },
              DATA.PERFORMANCE_METRICS.map(function (m) {
                var r = 36;
                var c = 2 * Math.PI * r;
                return e(
                  'div',
                  { key: m.id, className: 'spec-card', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' } },
                  e(
                    'div',
                    null,
                    e('div', { style: { fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 600, color: '#fff' } }, m.value),
                    e('div', { style: { fontSize: '14px', color: '#D5DCE8', marginTop: '4px' } }, m.label),
                    e('div', { className: 'mono', style: { fontSize: '12px', color: '#8D96A6', marginTop: '8px' } }, m.detail)
                  ),
                  e(
                    'svg',
                    { viewBox: '0 0 92 92', style: { width: '76px', height: '76px', flexShrink: 0, transform: 'rotate(-90deg)' } },
                    e('circle', { cx: 46, cy: 46, r: r, fill: 'none', stroke: 'rgba(255,255,255,0.08)', strokeWidth: 4 }),
                    e('circle', { cx: 46, cy: 46, r: r, fill: 'none', stroke: '#22D3EE', strokeWidth: 4, strokeDasharray: c, strokeDashoffset: c * (1 - m.percent / 100), strokeLinecap: 'round' })
                  )
                );
              })
            )
          )
        ),

        // 6. BATTERY & CHARGING
        e(
          'section',
          { id: 'battery', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container grid-2-equal' },
            e(
              'div',
              { className: 'spec-card', style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '28px' } },
              e(
                'div',
                { style: { position: 'relative', width: '190px', height: '190px', flexShrink: 0, margin: '0 auto' } },
                e(
                  'svg',
                  { viewBox: '0 0 200 200', style: { width: '100%', height: '100%', transform: 'rotate(-90deg)' } },
                  e('circle', { cx: 100, cy: 100, r: 86, fill: 'none', stroke: 'rgba(255,255,255,0.08)', strokeWidth: 7 }),
                  e('circle', {
                    cx: 100,
                    cy: 100,
                    r: 86,
                    fill: 'none',
                    stroke: chargeTelemetry.percent >= 100 ? '#34D399' : '#22D3EE',
                    strokeWidth: 7,
                    strokeLinecap: 'round',
                    strokeDasharray: ringCirc,
                    strokeDashoffset: ringOffset,
                    style: { transition: 'stroke-dashoffset 0.2s ease' }
                  })
                ),
                e(
                  'div',
                  { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' } },
                  e('div', { style: { fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 600, color: '#fff' } }, chargeTelemetry.percent + '%'),
                  e('div', { className: 'mono', style: { fontSize: '12px', color: '#22D3EE' } }, isCharging && chargeTelemetry.wattage > 0 ? chargeTelemetry.wattage + 'W Active' : 'Ready · 150W')
                )
              ),
              e(
                'div',
                { style: { flex: '1 1 220px' } },
                e('div', { className: 'mono', style: { fontSize: '12px', color: '#8D96A6' } }, 'Charging Stage'),
                e('div', { style: { fontSize: '16px', fontWeight: 500, color: '#fff', marginTop: '4px' } }, chargeTelemetry.stageLabel),
                e('div', { className: 'mono', style: { fontSize: '12px', color: '#9BA4B5', marginTop: '4px' } }, chargeTelemetry.etaMinutes > 0 ? 'Estimated ' + chargeTelemetry.etaMinutes + ' min to 100%' : 'Cell balanced at 4.45V'),
                e('input', {
                  type: 'range',
                  min: 5,
                  max: 100,
                  value: chargeLevel,
                  'aria-label': 'Inspect charge level',
                  onChange: function (ev) { setIsCharging(false); setChargeLevel(Number(ev.target.value)); },
                  style: { width: '100%', marginTop: '16px', accentColor: '#22D3EE' }
                }),
                e(
                  'div',
                  { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '16px' } },
                  e(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-primary-sm',
                      onClick: function () {
                        if (chargeLevel >= 100) { setChargeLevel(15); setIsCharging(true); } else { setIsCharging(!isCharging); }
                      }
                    },
                    isCharging ? 'Pause Simulation' : 'Simulate 150W Charge'
                  ),
                  e(
                    'button',
                    {
                      type: 'button',
                      className: 'tab-btn',
                      onClick: function () { setIsCharging(false); setChargeLevel(15); }
                    },
                    'Reset'
                  )
                )
              )
            ),
            e(
              'div',
              null,
              e('p', { className: 'kicker' }, '05. Silicon-Carbon Power'),
              e('h2', { className: 'section-title' }, 'Two days of endurance. Fourteen minutes to recharge.'),
              e('p', { className: 'section-lead' }, 'High-density silicon-carbon anode chemistry packs 5,800 mAh inside a 7.4 mm chassis with 150W HyperCharge and 65W magnetic wireless charging.'),
              e(
                'div',
                { className: 'metrics-3', style: { marginTop: '32px' } },
                e('div', null, e('div', { className: 'mono', style: { fontSize: '22px', color: '#fff' } }, '5,800 mAh'), e('div', { style: { fontSize: '12px', color: '#8D96A6' } }, 'Solid-State Cell')),
                e('div', null, e('div', { className: 'mono', style: { fontSize: '22px', color: '#fff' } }, '14 min'), e('div', { style: { fontSize: '12px', color: '#8D96A6' } }, '0–80% at 150W')),
                e('div', null, e('div', { className: 'mono', style: { fontSize: '22px', color: '#fff' } }, '65W'), e('div', { style: { fontSize: '12px', color: '#8D96A6' } }, 'Magnetic Wireless'))
              )
            )
          )
        ),

        // 7. COLOR STUDIO
        e(
          'section',
          { id: 'finishes', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container grid-2' },
            e(
              'div',
              { className: 'card-panel', style: { height: '480px', position: 'relative' } },
              Phone3D ? e(Phone3D, { finish: activeFinish, pose: { x: 0.08, y: Math.PI - 0.44, z: -0.03, cameraZ: 6.5 }, autoFloat: true }) : null,
              e('div', { className: 'mono', style: { position: 'absolute', top: '18px', left: '24px', fontSize: '12px', color: '#9BA4B5' } }, 'Finish Studio · ' + activeFinish.name)
            ),
            e(
              'div',
              null,
              e('p', { className: 'kicker' }, '06. Architectural Finishes'),
              e('h2', { className: 'section-title' }, 'Three titanium expressions.'),
              e(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '28px' } },
                DATA.FINISH_OPTIONS.map(function (opt) {
                  var sel = opt.id === activeFinish.id;
                  return e(
                    'button',
                    {
                      key: opt.id,
                      type: 'button',
                      className: 'finish-card' + (sel ? ' active' : ''),
                      onClick: function () { setFinishId(opt.id); }
                    },
                    e('span', { style: { width: '38px', height: '38px', borderRadius: '50%', background: opt.swatchHex, border: '2px solid ' + (sel ? opt.accentHex : opt.swatchRingHex), flexShrink: 0 } }),
                    e(
                      'div',
                      { style: { flex: 1 } },
                      e(
                        'div',
                        { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                        e('strong', { style: { color: '#fff', fontSize: '15px' } }, opt.name),
                        e('span', { className: 'mono', style: { fontSize: '12px', color: sel ? opt.accentHex : '#8D96A6' } }, sel ? 'Selected' : opt.subtitle)
                      ),
                      e('p', { style: { fontSize: '12px', color: '#9BA4B5', marginTop: '4px' } }, opt.description)
                    )
                  );
                })
              )
            )
          )
        ),

        // 8. SPECIFICATIONS
        e(
          'section',
          { id: 'specifications', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container' },
            e('p', { className: 'kicker' }, '07. Technical Specifications'),
            e('h2', { className: 'section-title' }, 'Precision down to the micron.'),
            e(
              'div',
              { className: 'specs-grid' },
              DATA.TECHNICAL_SPECS.map(function (cat) {
                return e(
                  'div',
                  { key: cat.category, className: 'spec-card' },
                  e('h3', { style: { fontSize: '18px', color: '#fff', paddingBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.08)' } }, cat.category),
                  e(
                    'dl',
                    { style: { margin: '18px 0 0', display: 'flex', flexDirection: 'column', gap: '14px' } },
                    cat.items.map(function (it) {
                      return e(
                        'div',
                        { key: it.label },
                        e('dt', { className: 'mono', style: { fontSize: '11px', color: '#8D96A6', textTransform: 'uppercase' } }, it.label),
                        e('dd', { style: { margin: '3px 0 0', fontSize: '14px', color: '#E4E8EF', fontWeight: 500 } }, it.value)
                      );
                    })
                  )
                );
              })
            )
          )
        ),

        // 9. FINAL LAUNCH & PRE-ORDER DEMO
        e(
          'section',
          { id: 'preorder', className: 'section reveal-section' },
          e(
            'div',
            { className: 'container' },
            e(
              'div',
              { style: { textAlign: 'center', maxWidth: '820px', margin: '0 auto' } },
              e('p', { className: 'kicker' }, 'VANTA X1 Launch Edition'),
              e('h2', { className: 'hero-title' }, 'THE FUTURE IS IN ', e('span', { className: 'silver-text' }, 'YOUR HANDS.')),
              e('p', { className: 'section-lead', style: { margin: '20px auto 0' } }, 'Reserve your launch configuration below. Starting at $1,199 USD.')
            ),
            e(
              'div',
              { id: 'preorder-form', className: 'form-card' },
              submittedRef
                ? e(
                    'div',
                    { role: 'status' },
                    e('p', { className: 'kicker' }, 'Demonstration Preview Confirmed'),
                    e('h3', { style: { fontSize: '26px', color: '#fff' } }, 'Configuration saved for ' + fullName.trim()),
                    e('p', { style: { marginTop: '10px', color: '#9BA4B5', fontSize: '14px' } }, 'This is a front-end launch demonstration only — no real payment was processed and no actual order has been placed.'),
                    e('p', { className: 'mono', style: { marginTop: '18px', color: '#fff', fontSize: '14px' } }, 'Demo Ref: ' + submittedRef + ' · ' + activeFinish.name + ' · ' + selectedStorage.label + ' · $' + selectedStorage.price.toLocaleString()),
                    e('button', {
                      type: 'button',
                      className: 'tab-btn',
                      style: { marginTop: '20px' },
                      onClick: function () { setSubmittedRef(null); setFullName(''); setEmail(''); setAckDemo(false); }
                    }, 'Configure Another Unit')
                  )
                : e(
                    'form',
                    { onSubmit: handlePreorderSubmit, noValidate: true, style: { display: 'flex', flexDirection: 'column', gap: '22px' } },
                    e(
                      'div',
                      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' } },
                      e('h3', { style: { fontSize: '22px', color: '#fff' } }, 'Configure VANTA X1'),
                      e('span', { className: 'mono', style: { fontSize: '20px', color: '#fff' } }, '$' + selectedStorage.price.toLocaleString())
                    ),
                    e(
                      'div',
                      { className: 'tabs-wrap' },
                      DATA.STORAGE_OPTIONS.map(function (st) {
                        return e('button', {
                          key: st.id,
                          type: 'button',
                          className: 'tab-btn' + (st.id === storageId ? ' active' : ''),
                          onClick: function () { setStorageId(st.id); }
                        }, st.label);
                      })
                    ),
                    e(
                      'div',
                      { className: 'form-grid-2' },
                      e(
                        'div',
                        null,
                        e('label', { htmlFor: 'st-name', style: { display: 'block', fontSize: '12px', color: '#CBD5E1', marginBottom: '6px' } }, 'Full Name'),
                        e('input', {
                          id: 'st-name',
                          type: 'text',
                          className: 'text-input',
                          value: fullName,
                          placeholder: 'Elena Vance',
                          onChange: function (ev) { setFullName(ev.target.value); }
                        }),
                        formErrors.fullName ? e('div', { className: 'field-error', role: 'alert' }, formErrors.fullName) : null
                      ),
                      e(
                        'div',
                        null,
                        e('label', { htmlFor: 'st-email', style: { display: 'block', fontSize: '12px', color: '#CBD5E1', marginBottom: '6px' } }, 'Email Address'),
                        e('input', {
                          id: 'st-email',
                          type: 'email',
                          className: 'text-input',
                          value: email,
                          placeholder: 'elena@studio.design',
                          onChange: function (ev) { setEmail(ev.target.value); }
                        }),
                        formErrors.email ? e('div', { className: 'field-error', role: 'alert' }, formErrors.email) : null
                      )
                    ),
                    e(
                      'div',
                      null,
                      e(
                        'label',
                        { style: { display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '12px', color: '#9BA4B5', cursor: 'pointer' } },
                        e('input', { type: 'checkbox', checked: ackDemo, onChange: function (ev) { setAckDemo(ev.target.checked); }, style: { marginTop: '3px', accentColor: '#22D3EE' } }),
                        'I understand VANTA X1 is a conceptual product showcase and submitting this form will not place a real order.'
                      ),
                      formErrors.acknowledgedDemo ? e('div', { className: 'field-error', role: 'alert' }, formErrors.acknowledgedDemo) : null
                    ),
                    e('button', { type: 'submit', className: 'btn btn-primary', style: { alignSelf: 'flex-start' } }, 'Complete Demo Reservation')
                  )
            ),
            e(
              'footer',
              { className: 'footer' },
              e(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' } },
                e('span', { className: 'brand-mark' }, 'VANTA'),
                e('span', { style: { fontSize: '12px', color: '#7C8698' } }, '© 2026 VANTA Industrial Design Lab · Conceptual flagship showcase.')
              )
            )
          )
        )
      )
    );
  }

  var rootEl = document.getElementById('root');
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(e(App));
  } else {
    ReactDOM.render(e(App), rootEl);
  }
})();
