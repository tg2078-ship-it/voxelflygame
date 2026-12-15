import { type Joinery, carbon, honey, jade, lamp, nickel, sides, steel, tile } from './scenery-joinery';

// Braces for native islands found in the posed model. Keep each bracket
// under the assembly it belongs to so that the moving clearances are real.
function loader(k:Joinery){
    const trim=k.meta.id==='hay_loader_forklift'?jade:honey;
    k.joint('vehicle_drive');
    k.box(0,2.857,-.062,1.883,.199,1.316,steel);
    k.box(0,3.919,-.121,1.263,.21,.881,tile);
    k.box(0,3.802,-.118,1.311,.116,.911,trim);
    for(const s of sides){
        k.strut(.824*s,2.878,.413,.514*s,3.842,.194,.123,carbon);
        k.strut(.821*s,2.879,-.626,.514*s,3.846,-.441,.122,carbon);
        k.box(.357*s,3.834,-.596,.397,.234,.166,carbon);
        k.box(.349*s,3.861,-.684,.285,.146,.092,lamp);
    }
    for(const z of [-.026,.622]){
        k.box(-1.304,.723,z,.201,.582,.119,steel);
        k.box(-1.146,.937,z,.518,.113,.116,nickel);
    }
    k.box(0,1.623,-.609,.087,.426,.091,carbon);
    k.box(.974,2.141,.387,.109,1.458,.184,trim);
    if(k.meta.id==='hay_loader_forklift'){
        k.joint('lifting_fork');
        for(const s of sides)k.box(.732*s,.748,-2.603,.229,.321,.597,trim);
    }
    k.joint();
}

export function fitNativeSupports(k:Joinery) {
    switch(k.meta.id){
        case 'hay_loader_forklift':
        case 'ore_transfer_loader':
            loader(k);
            break;
    }
}
