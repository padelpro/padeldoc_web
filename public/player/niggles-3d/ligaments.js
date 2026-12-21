/*
 * Schematic 3D centre lines in the reference figure's centimetre frame.
 * X points to the figure's left, Y up, Z anterior. Widths are for display.
 * Selected bands of the capsule and broad, fan-shaped complexes are reduced
 * to representative paths. They are guides for inspection, not pain targets.
 */
function ligamentPaths(f=0){
  const paths=[]
  for(const sign of [1,-1]){
    const side=sign===1?'L':'R'
    const add=(name,width,...line)=>{
      const points=line.map(([x,y,z])=>[sign*x,y,z])
      paths.push({name,side,points,width})
    }
    const shoulder=18.5-1.6*f
    // Same local axes as the humerus, radius and ulna in geometry/bones.py.
    const arm=(u,h,z)=>[19.75-1.6*f+.95106*u+.30902*h,145+.30902*u-.95106*h,z]
    const hip=8.6+.6*f

    // Distal clavicle to acromion, and the anterior glenohumeral capsule.
    add('Acromioclavicular ligament',.78,
      [shoulder-1.54,146.82,2.1],[shoulder-.37,147.2,1.58],[shoulder+.56,146.92,.26])
    add('Middle glenohumeral ligament',.69,
      [shoulder-1.97,145.29,-.45],[shoulder-1.28,144.44,1.22],
      [shoulder+.03,143.63,1.8],[shoulder+1.67,142.81,1.48])
    add('Inferior glenohumeral ligament (anterior band)',.79,
      [shoulder-1.97,143.13,.08],[shoulder-1.52,141.98,.83],
      [shoulder-.34,140.95,1.06],[shoulder+1.1,140.42,.51])

    // Medial elbow from humeral epicondyle to sublime tubercle.
    add('Ulnar collateral ligament of elbow (anterior bundle)',.67,
      arm(-3.23,29.88,-.66),arm(-2.87,31.12,-.33),
      arm(-2.3,32.66,-.48),arm(-1.88,33.77,-.27))
    // Lateral elbow complex. The annular ligament wraps the radial head
    // and connects to the two margins of the radial notch of the ulna.
    add('Radial collateral ligament of elbow',.53,
      arm(2.57,29.68,-.65),arm(2.42,30.77,.06),arm(2.18,31.98,.56))
    add('Lateral ulnar collateral ligament (LUCL)',.52,
      arm(2.54,29.67,-1.2),arm(2.51,30.9,-1.63),
      arm(2.04,32.19,-1.68),arm(1.11,33.54,-1.6),arm(-.05,34.8,-1.65))
    add('Annular ligament of radius',.58,
      arm(-.32,32.13,-.42),arm(.15,32.09,.16),arm(.78,32.04,.78),
      arm(1.56,32.02,.92),arm(2.19,32.02,.56),arm(2.61,32.06,-.07),
      arm(2.56,32.14,-.84),arm(1.99,32.2,-1.42),arm(1.21,32.24,-1.59),
      arm(.26,32.23,-1.59))

    // Wrist in supination. Positive u is the thumb side.
    add('Radial collateral ligament of wrist',.44,
      arm(2.29,57.22,1.71),arm(2.65,58.17,1.85),
      arm(2.75,59.1,1.98),arm(2.6,60.15,2.04))
    add('Ulnar collateral ligament of wrist',.45,
      arm(-2.46,57.28,1.55),arm(-2.69,58.35,1.85),arm(-2.49,59.3,2.16))
    add('Palmar radiocarpal ligament',.69,
      arm(1.55,57.36,2.88),arm(.91,58.42,3.04),
      arm(.28,59.28,2.88),arm(-.59,60.21,2.68))
    add('Dorsal radiocarpal ligament',.65,
      arm(1.17,57.31,.36),arm(.31,58.03,.22),
      arm(-.87,58.72,.59),arm(-1.95,59.04,1.05))

    // Anterior and posterior hip capsule. The upper and lower arms of
    // the inverted Y are represented by a continuous V-shaped centre line.
    add('Iliofemoral ligament',1.04,
      [hip+4.83,86.29,1.86],[hip+3.46,88.36,2.28],[hip+2.18,90.13,2.15],
      [hip+1.36,92.01,.92],[hip+1.32,89.47,2.2],[hip+1.84,86.68,1.86],
      [hip+2.4,83.79,1.28])
    add('Pubofemoral ligament',.89,
      [5.21,89.36,4.27],[hip-.98,87.82,3.28],
      [hip+.4,86.13,2.36],[hip+2.28,83.68,1.03])
    add('Ischiofemoral ligament',.98,
      [6.82,85.34,-2.8],[hip-.34,85.67,-3.38],
      [hip+1.99,86.94,-3.26],[hip+4.71,87.92,-2.18])

    // Cruciate paths cross in the intercondylar space, deep to the patella.
    add('Anterior cruciate ligament (ACL)',.86,
      [9.25,48.69,2.34],[9.74,49.94,.97],[9.98,50.96,-.63],[10.23,51.98,-2.21])
    add('Posterior cruciate ligament (PCL)',1.03,
      [9.52,47.79,-2.58],[9.23,49.45,-1.89],[8.95,50.92,-.37],[8.68,52.07,1.79])
    add('Medial collateral ligament (MCL)',1.04,
      [5.42,52.85,-.37],[5.15,50.47,.13],[5.29,48.05,.51],
      [5.84,45.21,1.01],[6.79,42.59,1.43])
    add('Lateral collateral ligament (LCL)',.61,
      [13.35,52.69,-.39],[13.62,50.72,-.56],[13.57,48.59,-.76],[13.33,46.94,-.69])

    // Ankle syndesmosis and the lateral collateral ligament complex.
    add('Anterior inferior tibiofibular ligament (AITFL)',.76,
      [11.53,10.05,1.65],[12.35,9.42,1.36],[13.06,8.96,.79],[13.59,8.44,.05])
    add('Anterior talofibular ligament (ATFL)',.68,
      [13.77,6.98,.09],[13.47,6.73,.98],[12.81,6.53,1.96],[12.09,6.3,2.32])
    add('Calcaneofibular ligament (CFL)',.54,
      [13.75,6.23,-.52],[13.62,5.51,-1.04],[13.41,4.68,-1.64],[13.08,3.75,-2.47])
    add('Posterior talofibular ligament (PTFL)',.71,
      [13.34,6.76,-1.28],[12.86,6.61,-1.69],[12.02,6.37,-1.81],[11.3,6.22,-1.61])
    // Representative bands of the medial deltoid ligament.
    add('Deltoid ligament (tibionavicular part)',.63,
      [8.14,7.53,1.29],[8.07,6.62,2.08],[8.26,5.93,2.96],[8.73,5.11,3.63])
    add('Deltoid ligament (tibiocalcaneal part)',.71,
      [8.04,7.12,.52],[8.14,6.05,.51],[8.47,5.1,.38],[9.28,4.28,.19])
    add('Deltoid ligament (posterior tibiotalar part)',.66,
      [8.18,7.75,-.35],[8.55,7.23,-.92],[9.13,6.63,-1.07],[9.83,6.22,-1.08])
  }
  return paths
}
