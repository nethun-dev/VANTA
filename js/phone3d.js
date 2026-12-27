(function () {
  var React = window.React;
  if (!React) return;
  var e = React.createElement;

  function detectSoftwareGl() {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return { supported: false, isSoftware: true };
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return {
        supported: true,
        isSoftware: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
      };
    } catch (err) {
      return { supported: false, isSoftware: true };
    }
  }

  function createRoundedRectShape(THREE, w, h, r) {
    var s = new THREE.Shape();
    var x = -w / 2;
    var y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function paintScreenCanvas(canvas, accentHex) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    ctx.fillStyle = '#030508';
    ctx.fillRect(0, 0, w, h);

    var g1 = ctx.createRadialGradient(w * 0.56, h * 0.44, 14, w * 0.5, h * 0.48, w * 0.85);
    g1.addColorStop(0, accentHex);
    g1.addColorStop(0.28, 'rgba(30,64,92,0.45)');
    g1.addColorStop(0.7, 'rgba(9,14,24,0.12)');
    g1.addColorStop(1, 'rgba(3,5,8,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < 4; i++) {
      ctx.beginPath();
      var yBase = h * (0.36 + i * 0.085);
      ctx.moveTo(-40, yBase + 120);
      ctx.bezierCurveTo(w * 0.22, yBase - 130 - i * 18, w * 0.72, yBase + 170, w + 40, yBase - 60 + i * 24);
      ctx.strokeStyle = i === 1 ? accentHex : 'rgba(226,232,240,0.45)';
      ctx.lineWidth = i === 1 ? 14 : 26 - i * 4;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(228,232,239,0.72)';
    ctx.font = '500 22px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MONDAY, DECEMBER 21', w / 2, h * 0.145);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 120px Outfit, sans-serif';
    ctx.fillText('09:41', w / 2, h * 0.255);
    ctx.fillStyle = 'rgba(228,232,239,0.48)';
    ctx.font = '500 16px monospace';
    ctx.fillText('VANTA X1 · 144Hz MICRO-OLED', w / 2, h * 0.885);
  }

  function Phone3DStage(props) {
    var finish = props.finish;
    var pose = props.pose || { x: 0.08, y: -0.34, z: 0.04, cameraZ: 5.3 };
    var autoFloat = props.autoFloat !== false;
    var mountRef = React.useRef(null);
    var finishRef = React.useRef(finish);
    var poseRef = React.useRef(pose);
    var screenUpdateRef = React.useRef(null);
    var fallbackState = React.useState(false);
    var useFallback = fallbackState[0];
    var setUseFallback = fallbackState[1];

    React.useEffect(function () {
      finishRef.current = finish;
      if (screenUpdateRef.current) screenUpdateRef.current(finish.screenAccentHex);
    }, [finish]);

    React.useEffect(function () {
      poseRef.current = pose;
    }, [pose]);

    React.useEffect(function () {
      var THREE = window.THREE;
      var container = mountRef.current;
      var cap = detectSoftwareGl();
      if (!THREE || !container || !cap.supported) {
        setUseFallback(true);
        return;
      }

      var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !cap.isSoftware, alpha: true });
      } catch (err) {
        setUseFallback(true);
        return;
      }

      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setPixelRatio(cap.isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2));

      var w = Math.max(container.clientWidth, 280);
      var h = Math.max(container.clientHeight, 360);
      renderer.setSize(w, h);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 40);
      camera.position.set(0, 0.05, poseRef.current.cameraZ);

      // Procedural studio reflection scene via PMREM
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x0b0f18);
      var panelMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      var panel1 = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), panelMat);
      panel1.position.set(4, 4, 4);
      panel1.lookAt(0, 0, 0);
      envScene.add(panel1);
      var panel2 = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      panel2.position.set(-5, 1, -4);
      panel2.lookAt(0, 0, 0);
      envScene.add(panel2);
      var envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();

      // 3-Point studio lighting
      var keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
      keyLight.position.set(5.8, 3.8, 3.4);
      scene.add(keyLight);
      scene.add(new THREE.HemisphereLight(0xcbd5e1, 0x0b0f18, 0.9));
      var rimLight = new THREE.DirectionalLight(finishRef.current.rimLightHex, 2.5);
      rimLight.position.set(-4.4, 2.2, -4.6);
      scene.add(rimLight);
      var accentPt = new THREE.PointLight(finishRef.current.rimLightHex, 2.4, 12);
      accentPt.position.set(2.2, -1.6, 2.8);
      scene.add(accentPt);

      // Multi-part VANTA X1 Group
      var root = new THREE.Group();
      var phoneW = 1.62;
      var phoneH = 3.42;
      var frameD = 0.15;

      var frameMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(finishRef.current.frameHex),
        metalness: finishRef.current.metalness,
        roughness: finishRef.current.roughness
      });
      var backMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(finishRef.current.backGlassHex),
        metalness: 0.2,
        roughness: 0.34
      });
      var plateauMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(finishRef.current.plateauHex),
        metalness: 0.85,
        roughness: 0.24
      });
      var darkMat = new THREE.MeshStandardMaterial({ color: 0x090b10, metalness: 0.9, roughness: 0.22 });
      var ringMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b4, metalness: 0.96, roughness: 0.16 });
      var sapphireMat = new THREE.MeshStandardMaterial({ color: 0x071525, metalness: 0.3, roughness: 0.05 });
      var actionMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(finishRef.current.accentHex),
        emissive: new THREE.Color(finishRef.current.accentHex),
        emissiveIntensity: 0.25,
        metalness: 0.7,
        roughness: 0.22
      });

      var frameGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(THREE, phoneW, phoneH, 0.24), {
        depth: frameD,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.024,
        bevelThickness: 0.022,
        curveSegments: 16
      });
      frameGeo.center();
      root.add(new THREE.Mesh(frameGeo, frameMat));

      var screenCanvas = document.createElement('canvas');
      screenCanvas.width = 512;
      screenCanvas.height = 1080;
      paintScreenCanvas(screenCanvas, finishRef.current.screenAccentHex);
      var screenTex = new THREE.CanvasTexture(screenCanvas);
      screenTex.encoding = THREE.sRGBEncoding;
      screenUpdateRef.current = function (hex) {
        paintScreenCanvas(screenCanvas, hex);
        screenTex.needsUpdate = true;
      };

      var screenW = phoneW - 0.11;
      var screenH = phoneH - 0.11;
      var screenGeo = new THREE.ShapeGeometry(createRoundedRectShape(THREE, screenW, screenH, 0.19), 16);
      var posAttr = screenGeo.attributes.position;
      var uvs = new Float32Array(posAttr.count * 2);
      for (var i = 0; i < posAttr.count; i++) {
        uvs[i * 2] = (posAttr.getX(i) + screenW / 2) / screenW;
        uvs[i * 2 + 1] = (posAttr.getY(i) + screenH / 2) / screenH;
      }
      screenGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      var screenMesh = new THREE.Mesh(screenGeo, new THREE.MeshStandardMaterial({
        map: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: screenTex,
        emissiveIntensity: 0.75,
        roughness: 0.08,
        metalness: 0.06
      }));
      screenMesh.position.z = frameD / 2 + 0.025;
      root.add(screenMesh);

      var backGeo = new THREE.ShapeGeometry(createRoundedRectShape(THREE, phoneW - 0.05, phoneH - 0.05, 0.22), 16);
      var backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -(frameD / 2 + 0.024);
      root.add(backMesh);

      var plateauGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(THREE, 0.84, 0.94, 0.18), {
        depth: 0.05,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.016,
        bevelThickness: 0.014,
        curveSegments: 12
      });
      plateauGeo.center();
      var plateauMesh = new THREE.Mesh(plateauGeo, plateauMat);
      plateauMesh.position.set(0.31, 1.12, -(frameD / 2 + 0.05));
      root.add(plateauMesh);

      function addLens(lx, ly, r) {
        var g = new THREE.Group();
        g.position.set(lx, ly, -(frameD / 2 + 0.088));
        var cyl = new THREE.CylinderGeometry(r, r * 1.04, 0.05, 24);
        cyl.rotateX(Math.PI / 2);
        g.add(new THREE.Mesh(cyl, darkMat));
        var ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.008, 0.012, 10, 28), ringMat);
        ring.position.z = -0.028;
        g.add(ring);
        var glass = new THREE.Mesh(new THREE.CircleGeometry(r * 0.84, 24), sapphireMat);
        glass.rotation.y = Math.PI;
        glass.position.z = -0.032;
        g.add(glass);
        root.add(g);
      }
      addLens(0.5, 1.34, 0.175);
      addLens(0.5, 0.91, 0.165);
      addLens(0.11, 1.13, 0.17);

      var btnR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.055), frameMat);
      btnR.position.set(phoneW / 2 + 0.024, 0.44, 0);
      root.add(btnR);
      var btnAct = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.17, 0.055), actionMat);
      btnAct.position.set(-(phoneW / 2 + 0.024), 0.9, 0);
      root.add(btnAct);
      var btnVol = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.055), frameMat);
      btnVol.position.set(-(phoneW / 2 + 0.024), 0.34, 0);
      root.add(btnVol);

      scene.add(root);

      var isDragging = false;
      var lastX = 0;
      var lastY = 0;
      var dragY = 0;
      var dragX = 0;
      var ptrX = 0;
      var ptrY = 0;

      function onDown(ev) {
        isDragging = true;
        lastX = ev.clientX;
        lastY = ev.clientY;
      }
      function onMove(ev) {
        var rect = renderer.domElement.getBoundingClientRect();
        if (rect.width > 0) {
          ptrX = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
          ptrY = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
        }
        if (isDragging) {
          dragY += (ev.clientX - lastX) * 0.01;
          dragX = Math.max(-0.7, Math.min(0.7, dragX + (ev.clientY - lastY) * 0.008));
          lastX = ev.clientX;
          lastY = ev.clientY;
        }
      }
      function onUp() { isDragging = false; }

      renderer.domElement.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);

      var disposed = false;
      var isVisible = true;
      var running = false;
      var frameId = 0;
      var lastTime = performance.now();
      var elapsed = 0;
      var prevPose = '';
      var tmpFrame = new THREE.Color();
      var tmpBack = new THREE.Color();
      var tmpPlat = new THREE.Color();
      var tmpRim = new THREE.Color();

      var io = new IntersectionObserver(function (entries) {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible && !running && !disposed) {
          lastTime = performance.now();
          tick();
        }
      }, { threshold: 0.02 });
      io.observe(container);

      function tick() {
        if (disposed || !isVisible) {
          running = false;
          return;
        }
        running = true;
        var now = performance.now();
        var dt = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;
        if (!reducedMotion) elapsed += dt;

        var f = finishRef.current;
        var p = poseRef.current;
        var pKey = p.x + ',' + p.y + ',' + p.cameraZ;
        if (pKey !== prevPose) {
          dragX = 0;
          dragY = 0;
          prevPose = pKey;
        }

        var k = 1 - Math.exp(-6 * dt);
        tmpFrame.setHex(f.frameHex);
        tmpBack.setHex(f.backGlassHex);
        tmpPlat.setHex(f.plateauHex);
        tmpRim.setHex(f.rimLightHex);
        frameMat.color.lerp(tmpFrame, k);
        backMat.color.lerp(tmpBack, k);
        plateauMat.color.lerp(tmpPlat, k);
        rimLight.color.lerp(tmpRim, k);
        accentPt.color.lerp(tmpRim, k);
        actionMat.color.lerp(tmpRim, k);

        var floatY = autoFloat && !reducedMotion ? Math.sin(elapsed * 1.35) * 0.08 : 0;
        var idleY = autoFloat && !reducedMotion ? Math.sin(elapsed * 0.65) * 0.14 : 0;
        root.position.y += (floatY - root.position.y) * k;
        root.rotation.x += (p.x + (reducedMotion ? 0 : ptrY * 0.08) + dragX - root.rotation.x) * k;
        root.rotation.y += (p.y + idleY + (reducedMotion ? 0 : ptrX * 0.14) + dragY - root.rotation.y) * k;
        root.rotation.z += (p.z - root.rotation.z) * k;
        camera.position.z += (p.cameraZ - camera.position.z) * k;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        if (cap.isSoftware) {
          frameId = window.setTimeout(tick, 90);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }

      tick();

      return function () {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        io.disconnect();
        renderer.domElement.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        envRT.dispose();
        renderer.dispose();
      };
    }, []);

    if (useFallback) {
      return e(
        'div',
        {
          style: {
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }
        },
        e(
          'svg',
          { viewBox: '0 0 260 520', style: { height: '90%', maxHeight: '460px', width: 'auto' }, role: 'img', 'aria-label': 'VANTA X1 in ' + finish.name },
          e('rect', { x: 16, y: 12, width: 228, height: 496, rx: 38, fill: finish.swatchHex, stroke: finish.swatchRingHex, strokeWidth: 3 }),
          e('rect', { x: 26, y: 22, width: 208, height: 476, rx: 30, fill: '#05080F' }),
          e('text', { x: 130, y: 150, textAnchor: 'middle', fill: '#F8FAFC', fontSize: 44, fontFamily: 'Outfit, sans-serif', fontWeight: 600 }, '09:41'),
          e('text', { x: 130, y: 454, textAnchor: 'middle', fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }, 'VANTA X1 · ' + finish.name.toUpperCase())
        )
      );
    }

    return e('div', {
      ref: mountRef,
      style: { width: '100%', height: '100%', cursor: 'grab', userSelect: 'none' },
      'aria-label': props.ariaLabel || 'Interactive 3D VANTA X1 model'
    });
  }

  window.VANTA_PHONE_3D = Phone3DStage;
})();
