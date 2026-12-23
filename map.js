window.BRO = window.BRO || {};

window.BRO.Map = {
  buildCore(scene) {
    const mat = (color, roughness = 0.9, extra = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness, ...extra });
    const add = (geometry, material, x, y, z, parent = scene) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      parent.add(mesh);
      return mesh;
    };

    // Bangladesh roadside landscape: layered soil, crop fields and wetland edges.
    const baseGround = add(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: window.BRO.Textures.soilTexture(), roughness: 1 }), 0, -0.12, 0);
    baseGround.rotation.x = -Math.PI / 2;
    baseGround.userData.walkable = true;
    const fieldMat = [mat(0x557b3c), mat(0x66884a), mat(0x7b8c45), mat(0x496b36)];
    for (let i = 0; i < 28; i++) {
      const x = (i % 7 - 3) * 42 + (i % 2) * 7;
      const z = (Math.floor(i / 7) - 1.5) * 150 - 20;
      const field = add(new THREE.PlaneGeometry(34, 125), fieldMat[i % fieldMat.length], x, -0.045, z);
      field.rotation.x = -Math.PI / 2;
      field.userData.walkable = true;
    }

    // Main two-way highway, shoulders, edge lines and broken centre markings.
    const roadShoulder = add(new THREE.PlaneGeometry(22, 1200), mat(0x777875, 0.96), 0, 0.005, 0);
    roadShoulder.rotation.x = -Math.PI / 2;
    roadShoulder.userData.walkable = true;
    const asphaltTex = window.BRO.Textures.asphaltTexture();
    const asphalt = add(new THREE.PlaneGeometry(18, 1200), new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.96 }), 0, 0.018, 0);
    asphalt.rotation.x = -Math.PI / 2;
    asphalt.userData.walkable = true;
    const lineMat = mat(0xe8e5d8, 0.7, { emissive: 0x151515 });
    const yellowMat = mat(0xe5b83d, 0.7);
    [-8.35, 8.35].forEach(x => add(new THREE.PlaneGeometry(0.18, 1200), lineMat, x, 0.032, 0).rotation.x = -Math.PI / 2);
    for (let z = -590; z <= 590; z += 18) {
      add(new THREE.PlaneGeometry(0.22, 8), yellowMat, 0, 0.035, z).rotation.x = -Math.PI / 2;
    }
    // Roadside drainage and compacted-earth shoulders.
    [-12.4, 12.4].forEach(x => {
      const drain = add(new THREE.BoxGeometry(1.1, 0.18, 1200), mat(0x454c42), x, -0.015, 0);
      drain.receiveShadow = true;
      add(new THREE.BoxGeometry(3.2, 0.12, 1200), mat(0x8b8065), x + (x < 0 ? -1.9 : 1.9), -0.01, 0);
    });

    // River crossing with a clearly visible shallow arched bridge.
    const water = add(new THREE.PlaneGeometry(1400, 58), mat(0x286b80, 0.2, { metalness: 0.08 }), 0, 0.015, -185);
    water.rotation.x = -Math.PI / 2;
    const deckMat = mat(0x3f484c, 0.88);
    const railMat = mat(0x1e514c, 0.62, { metalness: 0.12 });
    const accentMat = mat(0xd9b34a, 0.62, { metalness: 0.18 });
    const postMat = mat(0x24433f, 0.72);
    const bridgeLength = 64, bridgeSegments = 48, segmentLength = bridgeLength / bridgeSegments;
    const bridgeY = (z) => 0.12 + 1.18 * Math.max(0, 1 - Math.pow(Math.abs(z + 185) / 32, 2));
    for (let i = 0; i < bridgeSegments; i++) {
      const z = -217 + (i + 0.5) * segmentLength;
      const slope = (bridgeY(z + 0.15) - bridgeY(z - 0.15)) / 0.3;
      const slab = add(new THREE.BoxGeometry(19.5, 0.48, segmentLength + 0.045), deckMat, 0, bridgeY(z), z);
      slab.rotation.x = -Math.atan(slope);
      slab.userData.walkable = true;
      // Continuous yellow edge strips make the bridge deck easy to distinguish.
      [-8.95, 8.95].forEach(x => {
        const stripe = add(new THREE.BoxGeometry(0.16, 0.035, segmentLength + 0.04), accentMat, x, bridgeY(z) + 0.25, z);
        stripe.rotation.x = -Math.atan(slope);
      });
    }
    [-9.35, 9.35].forEach(x => {
      for (let i = 0; i <= bridgeSegments; i++) {
        const z = -217 + i * segmentLength;
        const post = add(new THREE.BoxGeometry(0.24, 0.95, 0.24), postMat, x, bridgeY(z) + 0.72, z);
        if (i % 4 === 0) {
          const cap = add(new THREE.BoxGeometry(0.34, 0.13, 0.34), accentMat, x, bridgeY(z) + 1.23, z);
        }
      }
      for (let i = 0; i < bridgeSegments; i++) {
        const z = -217 + (i + 0.5) * segmentLength;
        const slope = (bridgeY(z + 0.15) - bridgeY(z - 0.15)) / 0.3;
        const rail = add(new THREE.BoxGeometry(0.28, 0.22, segmentLength + 0.06), railMat, x, bridgeY(z) + 1.15, z);
        rail.rotation.x = -Math.atan(slope);
      }
    });

    // Ponds away from the carriageway, with natural banks.
    const pondMat = mat(0x347d8c, 0.18, { metalness: 0.08 });
    [[-56, -42, 19, 13], [62, 88, 25, 17], [-78, 220, 18, 12], [88, -330, 22, 15]].forEach(([x,z,rx,rz]) => {
      const bank = add(new THREE.CircleGeometry(1, 40), mat(0x8b8459), x, 0.005, z);
      bank.rotation.x = -Math.PI / 2; bank.scale.set(rx + 3, rz + 3, 1);
      const pond = add(new THREE.CircleGeometry(1, 48), pondMat, x, 0.018, z);
      pond.rotation.x = -Math.PI / 2; pond.scale.set(rx, rz, 1);
    });

    // Procedural palms and broadleaf trees, placed in roadside clusters.
    const trunkMat = mat(0x66503a);
    const leafMats = [mat(0x315d35), mat(0x3e713b), mat(0x557c3e)];
    function palm(x, z, scale = 1) {
      const trunk = add(new THREE.CylinderGeometry(0.18*scale, 0.32*scale, 5.2*scale, 9), trunkMat, x, 2.6*scale, z);
      trunk.rotation.z = (x % 2 ? 0.07 : -0.06);
      for (let a = 0; a < 7; a++) {
        const leaf = add(new THREE.ConeGeometry(0.38*scale, 4.3*scale, 5), leafMats[a%3], x, 5.1*scale, z);
        leaf.rotation.z = Math.PI / 2 + a * Math.PI / 3.5;
        leaf.rotation.x = 0.35 + a * 0.08;
      }
    }
    function tree(x, z, scale = 1) {
      add(new THREE.CylinderGeometry(0.22*scale, 0.38*scale, 3.2*scale, 8), trunkMat, x, 1.6*scale, z);
      const crown = add(new THREE.IcosahedronGeometry(2.2*scale, 1), leafMats[Math.abs(Math.floor(x+z))%3], x, 4.0*scale, z);
      crown.scale.y = 0.9;
    }
    for (let z=-560; z<=560; z+=34) {
      palm(-18-(z%3), z, 0.8 + (Math.abs(z)%4)*0.08);
      tree(19+(z%4), z+13, 0.8 + (Math.abs(z)%3)*0.1);
      if (z%68===0) tree(-31, z+8, 1.1);
    }

    // Rice paddies: low bunds, narrow irrigation channels and repeated crop rows.
    const cropMats=[mat(0x5f8738),mat(0x769846),mat(0x8b9d4e)];
    const dummy=new THREE.Object3D();
    for(let patch=0;patch<14;patch++){
      const side=patch%2===0?-1:1, px=side*(62+(patch%4)*18), pz=-470+Math.floor(patch/2)*145;
      const width=24+(patch%3)*7, depth=54+(patch%2)*18;
      const paddy=add(new THREE.PlaneGeometry(width,depth),mat(0x6d8752),px,-0.035,pz);
      paddy.rotation.x=-Math.PI/2;
      // Raised earthen paddy bunds.
      for(let edge=-1;edge<=1;edge+=2){
        add(new THREE.BoxGeometry(0.65,0.24,depth+1.5),mat(0x8b805c),px+edge*(width/2),0.06,pz);
      }
      const bladeGeo=new THREE.ConeGeometry(0.075,0.72,4);
      const bladeMat=cropMats[patch%cropMats.length];
      const count=190, crops=new THREE.InstancedMesh(bladeGeo,bladeMat,count);
      let n=0;
      for(let row=0;row<10;row++) for(let col=0;col<19;col++){
        const rx=px-width/2+1.2+col*(width-2.4)/18+(row%2)*0.22;
        const rz=pz-depth/2+2+row*(depth-4)/9;
        dummy.position.set(rx,0.28+(col%3)*0.025,rz);
        dummy.rotation.set(0,(row*col%7)*0.16,(col%2?0.08:-0.08));
        const scale=0.72+(col%4)*0.08;dummy.scale.set(scale,scale,scale);
        dummy.updateMatrix();crops.setMatrixAt(n++,dummy.matrix);
      }
      crops.instanceMatrix.needsUpdate=true;crops.castShadow=false;crops.receiveShadow=false;scene.add(crops);
    }

    // Banana groves and dense low shrubs around homesteads.
    function bananaPlant(x,z,scale=1){
      add(new THREE.CylinderGeometry(0.12*scale,0.2*scale,2.2*scale,8),mat(0x66834a),x,1.1*scale,z);
      for(let a=0;a<6;a++){
        const leaf=add(new THREE.ConeGeometry(0.24*scale,2.8*scale,5),leafMats[(a+1)%leafMats.length],x,2.25*scale,z);
        leaf.rotation.z=Math.PI/2+a*Math.PI/3;
        leaf.rotation.x=0.28+a*0.07;
      }
    }
    function shrub(x,z,scale=1){
      const bush=add(new THREE.IcosahedronGeometry(0.9*scale,1),leafMats[Math.abs(Math.floor(x+z))%leafMats.length],x,0.72*scale,z);
      bush.scale.set(1.25,0.8,0.9);
    }
    for(let i=0;i<34;i++){
      const side=i%2===0?-1:1, z=-520+i*31;
      if(i%3===0) bananaPlant(side*(35+(i%4)*3),z,0.8+(i%3)*0.12);
      if(i%2===0) shrub(side*(15+(i%5)*2),z+9,0.55+(i%3)*0.15);
    }

    // A few bamboo clusters at the edge of village yards.
    function bambooCluster(x,z){
      for(let b=0;b<7;b++){
        const bx=x+(b%3-1)*0.28, bz=z+Math.floor(b/3)*0.28;
        const stalk=add(new THREE.CylinderGeometry(0.045,0.065,5.5+(b%3)*0.5,7),mat(0x71834a),bx,2.8,bz);
        stalk.rotation.z=(b-3)*0.035;
        for(let h=1;h<5;h++) add(new THREE.TorusGeometry(0.052,0.018,5,8),mat(0x3f5c30),bx,0.6+h*1.0,bz);
      }
      for(let j=0;j<10;j++){
        const leaf=add(new THREE.ConeGeometry(0.12,1.5,4),leafMats[j%3],x+(j%4)*0.3,5.1+(j%3)*0.22,z+(j%3)*0.25);
        leaf.rotation.z=(j-4)*0.18;
      }
    }
    bambooCluster(-49,-80);bambooCluster(48,185);bambooCluster(-52,360);

    // Rural Bangladesh homesteads: varied tin roofs, plaster walls and verandas.
    const wallMats = [mat(0xc8b99a), mat(0xb7b4a4), mat(0xd2c7ad), mat(0x9fae9a)];
    const roofMats = [mat(0x65747b,0.65), mat(0x8b5140,0.75), mat(0x59666a,0.65)];
    function house(x,z,seed) {
      const g = new THREE.Group();
      g.name = "FallbackHouse_" + seed;
      // Meshes in this legacy fallback are positioned with world coordinates,
      // so store the actual spawn point separately for reliable replacement.
      g.userData.spawnX = x;
      g.userData.spawnZ = z;
      scene.add(g);
      const w = 5.5 + (seed%3)*1.2, h = 3.1 + (seed%2)*0.4, d = 5.2 + (seed%4)*0.5;
      add(new THREE.BoxGeometry(w,h,d), wallMats[seed%wallMats.length], x,h/2,z,g);
      const roofL = add(new THREE.BoxGeometry(w*0.59,0.14,d+0.7), roofMats[seed%roofMats.length], x-w*0.245,h+0.52,z,g);
      const roofR = add(new THREE.BoxGeometry(w*0.59,0.14,d+0.7), roofMats[seed%roofMats.length], x+w*0.245,h+0.52,z,g);
      roofL.rotation.z = -0.34; roofR.rotation.z = 0.34;
      // Corrugated galvanized-tin ribs.
      for (let r = -3; r <= 3; r++) {
        const dx = r * w * 0.075;
        const ribL = add(new THREE.BoxGeometry(0.045,0.055,d+0.48),mat(0x9aa3a3,0.48,{metalness:0.38}),x-w*0.245+dx,h+0.55+Math.abs(dx)*0.35,z,g);
        ribL.rotation.z = -0.34;
        const ribR = add(new THREE.BoxGeometry(0.045,0.055,d+0.48),mat(0x8b9698,0.48,{metalness:0.38}),x+w*0.245+dx,h+0.55+Math.abs(dx)*0.35,z,g);
        ribR.rotation.z = 0.34;
      }
      add(new THREE.BoxGeometry(1.1,2.1,0.12), mat(0x574537), x,h/2-0.5,z-d/2-0.07,g);
      add(new THREE.BoxGeometry(1.15,0.95,0.14), mat(0x577b83,0.35,{metalness:0.12}), x-w*0.27,h*0.67,z-d/2-0.09,g);
      // Window frame, centre divider, sill and raised entrance step.
      const wx=x-w*0.27, wy=h*0.67, wz=z-d/2-0.18, frameMat=mat(0x5a4938);
      add(new THREE.BoxGeometry(1.34,0.10,0.10),frameMat,wx,wy+0.53,wz,g);
      add(new THREE.BoxGeometry(1.34,0.10,0.10),frameMat,wx,wy-0.53,wz,g);
      add(new THREE.BoxGeometry(0.10,1.05,0.10),frameMat,wx-0.62,wy,wz,g);
      add(new THREE.BoxGeometry(0.10,1.05,0.10),frameMat,wx+0.62,wy,wz,g);
      add(new THREE.BoxGeometry(0.07,0.95,0.08),frameMat,wx,wy,wz-0.015,g);
      add(new THREE.BoxGeometry(1.5,0.12,0.35),mat(0x8b806d),wx,wy-0.58,wz,g);
      add(new THREE.BoxGeometry(1.35,0.12,0.55),mat(0x8b8065),x,0.18,z-d/2-0.35,g);
      add(new THREE.BoxGeometry(w+1.2,0.18,d+1.1), mat(0x796e5b), x,0.1,z,g);
      // Small veranda posts.
      [-w*0.32,w*0.32].forEach(dx=>add(new THREE.CylinderGeometry(0.07,0.07,2.3,7),mat(0xe0d5bd),x+dx,1.25,z-d/2-0.65,g));
    }
    // Procedural village houses remain as fallbacks until their matching GLBs load.
    [[-18,-12,1],[18,-12,2],[-26,42,3],[26,118,4],[-24,278,5],[25,370,6],[-16,-28,7],[28,205,8]].forEach(([x,z,seed]) => house(x,z,seed));
    // Load all three supplied house models concurrently; the fallback world stays playable.
    const importedHouseLoads = [
      ["ApartmentBuilding", window.BRO.ApartmentBuilding && window.BRO.ApartmentBuilding.load(scene, -16, -28)],
      ["ColorfulHouse", window.BRO.ColorfulHouse && window.BRO.ColorfulHouse.load(scene, 18, -12)],
      ["ModernHouse", window.BRO.ModernHouse && window.BRO.ModernHouse.load(scene, 28, 205)]
    ];
    Promise.allSettled(importedHouseLoads.map(([, load]) => load || Promise.resolve(null))).then((results) => {
      results.forEach((result, index) => {
        const label = importedHouseLoads[index][0];
        if (result.status === "fulfilled" && result.value) {
          console.info("[" + label + "] Original GLB loaded.");
        } else if (result.status === "rejected") {
          console.error("[" + label + "] GLB loading failed:", result.reason);
        } else {
          console.warn("[" + label + "] GLB was not loaded; fallback remains visible.");
        }
      });
    });
    for (let i=0;i<22;i++) {
      const side=i%2===0?-1:1, z=-500+Math.floor(i/2)*88+(i%3)*13;
      if(i%3===0) palm(side*43,z+12,0.75);
    }

    // Roadside market: small shops with signboards, awnings and varied facades.
    function shop(x,z,name,color,seed) {
      const g = new THREE.Group(); scene.add(g);
      add(new THREE.BoxGeometry(7.5,3.7,6), mat(0xb9b2a1), x,1.95,z,g);
      add(new THREE.BoxGeometry(8.2,0.22,6.8), roofMats[seed%roofMats.length], x,3.95,z,g);
      add(new THREE.BoxGeometry(2.1,1.9,0.16), mat(0x3d3025), x,1.45,z-3.08,g);
      add(new THREE.BoxGeometry(7.8,0.8,0.22), mat(color,0.7), x,3.25,z-3.12,g);
      const signTex = window.BRO.Textures.shopSign(name,color);
      const sign = add(new THREE.PlaneGeometry(7.2,0.68), new THREE.MeshStandardMaterial({map:signTex,roughness:0.75}), x,3.25,z-3.25,g);
      // Shop awning, striped valance, glazed display and counter.
      add(new THREE.BoxGeometry(8.4,0.13,1.45),mat(0x6b5140),x,2.65,z-3.65,g);
      for(let a=0;a<8;a++) add(new THREE.BoxGeometry(0.95,0.035,1.42),mat(a%2===0?color:0xe8dfc8),x-3.5+a,2.56,z-3.65,g);
      add(new THREE.BoxGeometry(3.5,1.25,0.12),mat(0x41616a,0.22,{transparent:true,opacity:0.72}),x+1.7,1.75,z-3.12,g);
      add(new THREE.BoxGeometry(2.8,0.85,0.7),mat(0x70543c),x-1.7,0.85,z-2.95,g);
      add(new THREE.BoxGeometry(2.2,0.08,0.55),mat(0x9b7954),x-1.7,1.32,z-2.95,g);
      return g;
    }
    const market = [
      [-22,-24,"মায়ের দোয়া চা-স্টল","#8b4b25"],[23,-54,"নিউ বাংলা ফার্মেসি","#176b62"],
      [-25,40,"হাইওয়ে হোটেল","#9b3f32"],[25,118,"মুদি ও জেনারেল স্টোর","#315c48"],
      [-24,278,"রহমান মোটরস ওয়ার্কশপ","#475569"],[25,370,"বাংলাদেশ ফুড কর্নার","#8b5b28"]
    ];
    // Keep market buildings visible as fallback until each imported GLB is confirmed loaded.
    market.forEach((s,i) => shop(s[0],s[1],s[2],s[3],i));

    // Highway destination signs mounted on roadside posts, never embedded in the ground.
    function roadSign(x,z,top,bottom) {
      const g=new THREE.Group(); scene.add(g);
      add(new THREE.CylinderGeometry(0.09,0.12,4.2,8),mat(0x777d7b),x,2.1,z,g);
      add(new THREE.BoxGeometry(6.8,1.65,0.16),mat(0x075b42,0.6),x,4.05,z,g);
      const tex=document.createElement("canvas"); tex.width=1024; tex.height=256;
      const c=tex.getContext("2d"); c.fillStyle="#075b42";c.fillRect(0,0,1024,256);
      c.strokeStyle="#f5f4e9";c.lineWidth=10;c.strokeRect(12,12,1000,232);
      c.fillStyle="#fff";c.textAlign="center";c.font="bold 76px Arial";
      c.fillText(top,512,108);c.font="bold 54px Arial";c.fillText(bottom,512,190);
      const map=new THREE.CanvasTexture(tex);
      const face=add(new THREE.PlaneGeometry(6.65,1.5),new THREE.MeshBasicMaterial({map}),x,4.05,z-0.095,g);
      return g;
    }
    roadSign(-14,-12,"MEHERPUR 35 KM","MUJIBNAGAR 45 KM");
    roadSign(14,315,"DHAKA 120 KM","KUSHTIA 62 KM");

    // Large roadside commercial billboards. Artwork is original placeholder artwork;
    // official brand photography/logos can be swapped for licensed assets later.
    function billboard(x,z,brand,headline,base,accent,kind) {
      const g=new THREE.Group();scene.add(g);
      add(new THREE.CylinderGeometry(0.18,0.22,7.2,10),mat(0x777777),x,3.6,z,g);
      add(new THREE.BoxGeometry(10.5,5.2,0.28),mat(0xf4f0e8),x,8.1,z,g);
      const c=document.createElement("canvas");c.width=1200;c.height=600;
      const ctx=c.getContext("2d");
      const grad=ctx.createLinearGradient(0,0,1200,600);grad.addColorStop(0,base);grad.addColorStop(1,accent);
      ctx.fillStyle=grad;ctx.fillRect(0,0,1200,600);
      ctx.fillStyle="rgba(255,255,255,.14)";ctx.beginPath();ctx.arc(950,280,210,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#fff";ctx.font="bold 76px Arial";ctx.fillText(brand,65,145);
      ctx.font="bold 58px Arial";ctx.fillText(headline,65,245);
      ctx.font="30px Arial";ctx.fillText(kind,65,315);
      ctx.fillStyle="#fff";ctx.fillRect(65,390,400,8);
      const texture=new THREE.CanvasTexture(c);
      add(new THREE.PlaneGeometry(10.25,4.95),new THREE.MeshBasicMaterial({map:texture}),x,8.1,z-0.16,g);
    }
    billboard(-25,72,"Sunsilk Black Shine","SHINE THAT STANDS OUT","#151b2b","#5b245f","Original in-game billboard artwork");
    billboard(26,230,"Mr. Noodles","TASTE THE FUN","#d51d2b","#f3a51b","Original in-game billboard artwork");

    // Ambient village details: fences, utility poles and overhead wires.
    for(let z=-480;z<=480;z+=48){
      [-34,34].forEach(x=>{
        add(new THREE.CylinderGeometry(0.1,0.13,7,7),mat(0x6e6759),x,3.5,z);
        add(new THREE.BoxGeometry(3.6,0.12,0.12),mat(0x55534d),x,6.35,z);
        add(new THREE.BoxGeometry(0.18,0.16,0.18),mat(0x9b9b8c),x,6.5,z);
      });
    }
    // Sagging overhead distribution cables between roadside utility poles.
    [-34,34].forEach(x=>{
      const pts=[];
      for(let z=-480;z<=480;z+=48) pts.push(new THREE.Vector3(x,6.48-0.18*Math.abs((z%96)/96),z));
      const curve=new THREE.CatmullRomCurve3(pts);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve,220,0.025,5,false),mat(0x292d2b,0.5,{metalness:0.25})));
    });
    // Reflective road studs and concrete drainage details.
    for(let z=-560;z<=560;z+=28) [-8.9,8.9].forEach(x=>add(new THREE.BoxGeometry(0.16,0.10,0.28),mat(0xd9d5bf,0.35,{emissive:0x292929}),x,0.08,z));
  }
};
