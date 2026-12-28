import {addFontSign} from './sign-fonts.js';
export function addHallSign({group,cssPlane,cssScene,x,z,y}){
 const c=cssScene?cssPlane(1.95,.75,{whiteSpace:'nowrap',textAlign:'center'},x,y,z,[0,y,0]):null;
 if(c){c.element.setAttribute('aria-label','Холл');c.element.dataset.hallSign='true'}
 return addFontSign({key:'hall',group,width:1.65,maxHeight:.46,position:[0,y,.19],css:c});
}
