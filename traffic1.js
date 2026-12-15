window.BRO = window.BRO || {};

window.BRO.Traffic1 = {
  vehicles: [],
  init(scene) {
    const paint=(color,roughness=0.55)=>new THREE.MeshStandardMaterial({color,roughness,metalness:0.08});
    const rubber=paint(0x17191a,0.92), glass=new THREE.MeshStandardMaterial({color:0x9fc6cf,roughness:0.18,transparent:true,opacity:0.72});
    const metal=paint(0x5c625f,0.42), lamp=new THREE.MeshStandardMaterial({color:0xfff1c2,emissive:0x4b3d20}), tail=new THREE.MeshStandardMaterial({color:0xb51e24,emissive:0x3d0808});
    function makeCng(x,z,dir,index) {
      const g=new THREE.Group(), green=paint(index%2?0x167447:0x16834b,0.48), yellow=paint(0xd5b82e,0.52);
      const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
      add(new THREE.BoxGeometry(1.35,0.22,2.55),metal,0,0.52,0);
      add(new THREE.BoxGeometry(1.42,0.92,1.45),green,0,1.03,0.38);
      add(new THREE.BoxGeometry(1.38,0.18,1.35),yellow,0,1.55,0.35);
      // Open-sided passenger cabin with painted pillars and a metal canopy.
      [-0.62,0.62].forEach(px=>{
        add(new THREE.BoxGeometry(0.10,1.05,0.10),green,px,1.85,-0.48);
        add(new THREE.BoxGeometry(0.10,1.05,0.10),green,px,1.85,0.95);
        add(new THREE.BoxGeometry(0.10,0.95,0.10),green,px,1.82,0.05);
      });
      add(new THREE.BoxGeometry(1.32,0.12,1.55),yellow,0,2.38,0.23);
      const wind=add(new THREE.PlaneGeometry(1.12,0.78),glass,0,1.92,-0.535);wind.rotation.x=-0.12;
      add(new THREE.BoxGeometry(1.30,0.10,0.12),green,0,2.34,-0.48);
      add(new THREE.BoxGeometry(0.92,0.20,0.48),paint(0x4c3030),0,1.10,0.58);
      add(new THREE.BoxGeometry(0.42,0.58,0.38),paint(0x8b552f),0,1.48,-0.26);
      add(new THREE.SphereGeometry(0.19,10,8),paint(0x9b6846),0,1.88,-0.26);
      add(new THREE.BoxGeometry(1.25,0.24,0.12),green,0,0.95,-1.29);
      [-0.43,0.43].forEach(px=>{
        add(new THREE.BoxGeometry(0.22,0.16,0.08),lamp,px,1.05,-1.36);
        add(new THREE.BoxGeometry(0.18,0.16,0.08),tail,px,0.96,1.30);
      });
      const wheels=[], wheelGeo=new THREE.CylinderGeometry(0.34,0.34,0.16,16);wheelGeo.rotateZ(Math.PI/2);
      [[0,-0.98],[-0.76,0.82],[0.76,0.82]].forEach(([wx,wz])=>{
        const w=new THREE.Mesh(wheelGeo,rubber);w.position.set(wx,0.43,wz);w.castShadow=true;g.add(w);wheels.push(w);
        const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,0.18,12),metal);hub.rotation.z=Math.PI/2;hub.position.copy(w.position);g.add(hub);
      });
      [-0.78,0.78].forEach(px=>add(new THREE.BoxGeometry(0.08,0.08,0.25),metal,px,2.0,-0.52));
      add(new THREE.BoxGeometry(1.15,0.18,0.08),paint(0x262a28),0,0.35,1.32);
      g.position.set(x,0,z);if(dir>0)g.rotation.y=Math.PI;scene.add(g);
      return {mesh:g,wheels,dir,speed:0.11+index*0.018};
    }
    this.vehicles=[];
    for(let i=0;i<6;i++){const dir=i%2===0?1:-1;this.vehicles.push(makeCng(dir>0?-4.7:4.7,-240+i*82,dir,i));}
  },
  update() {
    this.vehicles.forEach(v=>{
      v.mesh.position.z+=v.dir*v.speed;
      v.wheels.forEach(w=>{w.rotation.x+=v.dir*0.12;});
      if(v.mesh.position.z>270)v.mesh.position.z=-270;
      if(v.mesh.position.z< -270)v.mesh.position.z=270;
    });
  }
};
