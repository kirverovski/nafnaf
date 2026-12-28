import * as THREE from 'three';
const COLORS={wall:['#83533c','#523121'],desk:['#dbb58c','#9d7551']};
export function signMaterials(kind='wall'){return COLORS[kind].map(color=>new THREE.MeshBasicMaterial({color}));}
export function signText(el,kind='wall'){const [face,edge]=COLORS[kind];el.style.color=face;el.style.textShadow='0 1px 0 '+edge+', 1px 2px 0 '+edge+', 2px 3px 4px #28190c45';return el;}
