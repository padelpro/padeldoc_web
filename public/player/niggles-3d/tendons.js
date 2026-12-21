/*
 * Illustrative tendon courses on the reference skeleton. Anchor paths and
 * widths are hand-authored visual guides in model cm, not clinical measurements.
 * X points to the figure's left, Y upwards and Z anteriorly.
 */
function tendonPaths(f) {
  const paths = []
  // Local arm coordinates (radial, distal, anterior) match the bone generator.
  const arm = ([u,h,z]) => [19.75-1.6*f+.95106*u+.30902*h,145+.30902*u-.95106*h,z]
  const add = (name,width,points) => {
    for(const sign of [1,-1]) paths.push({
      name,side:sign===1?'L':'R',width,
      points:points.map(([x,y,z])=>[sign*x,y,z])
    })
  }
  const upper = (name,width,points) => add(name,width,points.map(arm))

  // Cuff insertions and long head of biceps in the bicipital groove.
  upper('Supraspinatus tendon',1.45,[[-5.7,-1.7,-4.3],[-3.4,-1.9,-2.8],[-1.2,-1.8,-1.3],[.6,-1.5,-.4],[2.05,-.65,-.25]])
  upper('Infraspinatus tendon',1.5,[[-5.9,5.3,-7.2],[-3.7,3.8,-5.7],[-1.8,2.4,-4.15],[.4,1.3,-3.3],[2.2,.7,-2.3]])
  upper('Teres minor tendon',1.12,[[-4.8,8.1,-5.21],[-2.8,6.1,-4.75],[-.35,4.2,-3.9],[2.2,2.8,-2.3]])
  upper('Subscapularis tendon',1.36,[[-6.3,1.75,-1.3],[-4.7,1.6,.6],[-3.0,1.55,1.7],[-1.85,1.9,1.93],[-.6,2.2,1.85]])
  upper('Long head of biceps tendon',.77,[[-3.3,-.25,-.6],[-2.0,-.8,.85],[-.7,-.58,1.8],[.44,.58,2.12],[.57,3.8,1.95],[.34,7.8,2.37],[.12,11,3.1]])

  // Epicondylar origins and the radial tuberosity and olecranon insertions.
  upper('Common extensor tendon',1.25,[[2.56,29.3,-1.18],[2.71,31,-1.29],[2.97,32.8,-1.48],[3.05,35.9,-1.92]])
  upper('Common flexor tendon',1.34,[[-3.24,29.6,-.52],[-3.14,31.12,.06],[-2.67,33.3,1.17],[-2.22,35.7,2.11]])
  upper('Distal biceps tendon',.94,[[-.48,23.4,3.1],[-.57,27.2,2.12],[-.45,30.2,1.75],[-.08,32.55,1.25],[.52,34.4,.08]])
  upper('Triceps tendon',1.7,[[-.36,22.4,-4.32],[-.5,25.9,-3.8],[-.63,28.6,-3.79],[-.74,30.5,-3.88]])

  // Palmar and dorsal wrist landmarks. The thumb is on the radial side.
  upper('Flexor carpi radialis tendon',.57,[[.65,46,3.1],[.89,51,2.92],[1.13,55.8,2.94],[1.2,58.4,3.18],[1.67,60.1,2.91],[2.03,61.25,2.35]])
  upper('Flexor carpi ulnaris tendon',.58,[[-1.84,46.6,2.11],[-1.65,50.9,2.21],[-1.7,55,2.35],[-1.68,57.5,2.48],[-1.93,59.15,2.61]])
  upper('Extensor carpi radialis longus tendon',.48,[[2.12,45.1,-1.57],[1.93,51,-.75],[1.59,55.2,-.08],[1.49,58.1,.38],[1.71,60.2,.7],[2.12,61.36,1.16]])
  upper('Extensor carpi ulnaris tendon',.57,[[-1.61,46.9,-1.24],[-1.77,51.25,-.21],[-1.72,55,.22],[-1.65,57.72,.64],[-2.14,59.5,.81],[-2.26,61.22,1.14]])
  upper('Abductor pollicis longus tendon',.48,[[2.34,49.5,-.39],[2.4,53.42,.47],[2.45,56.72,1.38],[2.5,58.82,1.89],[2.57,61.44,2.42]])

  // The lateral and anterior facets of the greater trochanter.
  const hip = 8.6+.6*f
  add('Gluteus medius tendon',1.85,[[hip+5.9,94,-3.65],[hip+6.6,91.46,-2.3],[hip+7,89.02,-1.26],[hip+7.13,86.84,-.58]])
  add('Gluteus minimus tendon',1.24,[[hip+4.08,94,3.48],[hip+4.47,91.3,2.98],[hip+4.92,88.31,2.07],[hip+5.23,86.12,1.83]])

  // Knee extensor mechanism. The patellar tendon is also called the patellar ligament.
  add('Quadriceps tendon',2.55,[[9.18,61.3,6.08],[9.36,57.7,5.45],[9.39,54.76,5.16],[9.4,52.62,5.84]])
  add('Patellar tendon',2.13,[[9.4,48.33,5.84],[9.41,47.02,5.44],[9.44,45.64,4.81],[9.46,44.08,4.05]])
  add('Distal biceps femoris tendon',1.15,[[12.5,61,-5.14],[12.72,56.4,-3.76],[13.08,51.57,-2.75],[13.41,48.67,-1.91],[13.24,46.9,-1.28]])
  add('Distal semitendinosus tendon',.86,[[6.15,61.4,-5.34],[5.47,56.25,-4.12],[5.15,51.25,-2.74],[5.05,48.6,-.64],[5.21,46.68,1.57],[6.68,44.42,3.19]])

  // Achilles, anterior ankle, and the paths behind the two malleoli.
  add('Achilles tendon',1.33,[[10.43,23.64,-5.54],[10.68,19.3,-4.62],[10.81,15.2,-4.25],[10.89,10.05,-3.38],[10.91,7.27,-3.61],[10.95,4.93,-4.36],[10.98,3.38,-5]])
  add('Tibialis anterior tendon',.78,[[11.55,22,3.29],[10.85,16.3,3.23],[10.24,11.02,3.19],[9.77,8.5,3.27],[9.38,6.34,4.02],[8.61,4.93,5.14],[7.83,3.8,5.96]])
  add('Tibialis posterior tendon',.7,[[9.16,16.4,-2.4],[8.61,12.58,-1.74],[8.22,9.12,-1.1],[8.02,7.05,-.67],[7.95,5.67,.42],[8.12,4.73,2.68],[8.42,4.41,3.54]])
  add('Fibularis brevis tendon',.63,[[12.87,17.1,-2.02],[13.14,12.75,-1.88],[13.22,9.2,-1.91],[13.41,6.56,-1.83],[13.58,5.16,-.95],[13.86,4.15,1.1],[14.12,3.52,3.67],[13.88,3.35,5.7]])
  return paths
}
