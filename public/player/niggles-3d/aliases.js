/* The Padel Doc's addition to kit v1.2 (N3D, 20 Dec 2026): plain words a player might type in Find anatomy for a
   structure the catalogue names differently, such as "calcaneal tendon" for the Achilles tendon or "kneecap" for the
   patella. Search only. A structure's catalogue, layer, id, side and name, and so everything that is ever saved, are
   exactly as before: these words are never stored, sent or shown as a structure's name. Body words only, never the
   name of a condition. Each key is a name in structure.js for that layer (the repo's map3d.test.mjs checks every one). */
const searchAliases={
 tendons:{
  'Achilles tendon':'calcaneal tendon heel cord',
  'Patellar tendon':'kneecap tendon patella tendon patellar ligament',
  'Quadriceps tendon':'quad tendon quads tendon',
  'Common extensor tendon':'outer elbow outside of the elbow lateral elbow',
  'Common flexor tendon':'inner elbow inside of the elbow medial elbow',
  'Supraspinatus tendon':'rotator cuff',
  'Infraspinatus tendon':'rotator cuff',
  'Subscapularis tendon':'rotator cuff',
  'Teres minor tendon':'rotator cuff',
  'Long head of biceps tendon':'biceps tendon at the shoulder',
  'Distal biceps tendon':'biceps tendon at the elbow',
  'Fibularis brevis tendon':'peroneal tendon peroneus brevis',
  'Distal biceps femoris tendon':'hamstring tendon outer',
  'Distal semitendinosus tendon':'hamstring tendon inner',
  'Gluteus medius tendon':'glute tendon',
  'Gluteus minimus tendon':'glute tendon'
 },
 bones:{
  'Patella':'kneecap knee cap',
  'Clavicle':'collarbone collar bone',
  'Scapula':'shoulder blade',
  'Tibia':'shin bone shinbone',
  'Fibula':'outer shin bone',
  'Femur':'thigh bone thighbone',
  'Calcaneus':'heel bone',
  'Talus':'ankle bone',
  'Sternum':'breastbone breast bone',
  'Humerus':'upper arm bone',
  'Radius':'forearm bone thumb side',
  'Ulna':'forearm bone little finger side',
  'Mandible':'jaw jawbone',
  'Sacrum and coccyx':'tailbone tail bone',
  'Hip bone':'pelvis pelvic bone'
 },
 muscles:{
  'Gastrocnemius (lateral head)':'calf',
  'Gastrocnemius (medial head)':'calf',
  'Soleus':'calf lower calf',
  'Rectus femoris':'quads quadriceps front of thigh',
  'Vastus lateralis':'quads quadriceps outer thigh',
  'Vastus medialis':'quads quadriceps inner thigh',
  'Biceps femoris':'hamstring hamstrings outer',
  'Medial hamstrings':'hamstring inner',
  'Gluteus maximus':'glutes glute buttock',
  'Gluteus medius':'glutes glute side of hip',
  'Hip adductors':'groin inner thigh',
  'Latissimus dorsi':'lats',
  'Trapezius':'traps',
  'Pectoralis major':'pecs chest',
  'Rectus abdominis':'abs stomach',
  'External oblique':'obliques side of the stomach',
  'Deltoid':'delts shoulder',
  'Fibularis group':'peroneals peroneal outer lower leg',
  'Tibialis anterior':'shin muscle',
  'Erector spinae':'back muscles',
  'Biceps brachii':'biceps',
  'Triceps brachii':'triceps',
  'Sternocleidomastoid':'neck',
  'Tensor fasciae latae':'tfl outer hip',
  'Forearm extensors':'back of forearm',
  'Forearm flexors':'front of forearm'
 },
 ligaments:{
  'Anterior talofibular ligament (ATFL)':'outside ankle ligament lateral ankle',
  'Calcaneofibular ligament (CFL)':'outside ankle ligament lateral ankle',
  'Posterior talofibular ligament (PTFL)':'outside ankle ligament lateral ankle',
  'Deltoid ligament (tibionavicular part)':'inside ankle ligament medial ankle',
  'Deltoid ligament (tibiocalcaneal part)':'inside ankle ligament medial ankle',
  'Deltoid ligament (posterior tibiotalar part)':'inside ankle ligament medial ankle',
  'Medial collateral ligament (MCL)':'inside knee ligament',
  'Lateral collateral ligament (LCL)':'outside knee ligament',
  'Acromioclavicular ligament':'ac joint top of shoulder'
 },
 joints:{}
}
function aliasWords(it){
 const layer=it&&searchAliases[it.kind]
 return layer&&Object.hasOwn(layer,it.name)?layer[it.name]:''
}
if(typeof module!=='undefined')module.exports={searchAliases,aliasWords}
