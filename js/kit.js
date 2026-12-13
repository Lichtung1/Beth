/* Loads the Blender kit (models + baked textures) from js/assets.js.
   Each model is flattened into plain meshes in Babylon's coordinates and
   turned to a known facing, so world.js can place them like the slabs:
     crt     glass faces -Z, origin at the centre of the body
     fin     sticks out toward +X from its wall, origin at the wall, bottom
     coffer  hangs up from y = 0 (its underside), centred
     plinth  sits on y = 0, centred, 1 x 1 x 1 (scaled when placed)
   If anything fails, world.js falls back to the code-built boxes. */
(function () {
  const V3 = BABYLON.Vector3;

  function bytes(b64) {
    const s = atob(b64), a = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a;
  }

  function turn(meshes, angle) {
    const m = BABYLON.Matrix.RotationY(angle);
    meshes.forEach((x) => { x.bakeTransformIntoVertices(m); x.computeWorldMatrix(true); x.refreshBoundingInfo(); });
  }
  const center = (ms) => {
    let lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9);
    ms.forEach((m) => { m.refreshBoundingInfo(); const b = m.getBoundingInfo().boundingBox; lo = V3.Minimize(lo, b.minimumWorld); hi = V3.Maximize(hi, b.maximumWorld); });
    return { lo, hi, c: lo.add(hi).scale(0.5) };
  };

  window.loadKit = async function (scene) {
    const A = window.ASSETS;
    if (!A || !BABYLON.LoadAssetContainerAsync) return null;
    const kit = { tex: A.textures || {} };
    for (const [name, b64] of Object.entries(A.models || {})) {
      const c = await BABYLON.LoadAssetContainerAsync(bytes(b64), scene, { pluginExtension: ".glb" });
      c.addAllToScene();
      const meshes = c.meshes.filter((m) => m.getTotalVertices() > 0);
      meshes.forEach((m) => {
        m.computeWorldMatrix(true);
        // glTF comes in through a mirrored root; once that's baked in, the winding is backwards
        const mirrored = m.getWorldMatrix().determinant() < 0;
        m.setParent(null);
        m.bakeCurrentTransformIntoVertices();
        if (mirrored) m.flipFaces(false);
        m.computeWorldMatrix(true);
        m.material = null; m.isPickable = false;
      });
      c.meshes.filter((m) => m.getTotalVertices() === 0).forEach((m) => m.dispose());
      c.transformNodes.forEach((t) => t.dispose());
      const byName = {};
      meshes.forEach((m) => (byName[m.name.replace(/_primitive\d+$/, "")] = m));

      // normalise facing
      if (name === "crt" && byName.crt_glass && byName.crt_body) {
        if (center([byName.crt_glass]).c.z > center([byName.crt_body]).c.z) turn(meshes, Math.PI);
        // The bowed glass is an open sheet. Its visible front points down -Z.
        const glass = byName.crt_glass;
        if (glass.getVerticesData("normal")[2] > 0) glass.flipFaces(true);
        // The seven vent strips in the original kit were level over a
        // tapered case. Seat them on the slope from y=.40 to .28.
        const body = byName.crt_body, points = body.getVerticesData("position");
        for (let i=0;i<points.length;i+=3) {
          const y=points[i+1], z=points[i+2];
          if (Math.abs(z)<=.201 && y>=.394 && y<=.416)
            points[i+1] -= .12*(z+.32)/.79;
        }
        body.setVerticesData("position",points);
        for (const m of [glass,body]) {
          // The mirrored root is gone. Use the same front face as Babylon's
          // unmirrored meshes, or the hollow case renders inside out.
          m.sideOrientation = BABYLON.Material.CounterClockWiseSideOrientation;
          const normals = [];
          BABYLON.VertexData.ComputeNormals(m.getVerticesData("position"),m.getIndices(),normals);
          m.setVerticesData("normal",normals);
        }
      }
      if (name === "fin" && byName.fin) {
        const c0 = center([byName.fin]).c;   // the off-centre axis is the one it sticks out along
        if (Math.abs(c0.z) > Math.abs(c0.x)) turn(meshes, c0.z > 0 ? Math.PI / 2 : -Math.PI / 2);
        if (center([byName.fin]).c.x < 0) turn(meshes, Math.PI);
      }
      // the figure is modelled facing front in Blender (-Y, the Front view); that arrives here facing +Z, away from you
      if (name === "beth" && byName.beth) turn(meshes, Math.PI);
      // templates are hidden; world.js renders them through thin instances or clones
      meshes.forEach((m) => m.setEnabled(false));
      kit[name] = byName;
    }
    return kit;
  };
})();
