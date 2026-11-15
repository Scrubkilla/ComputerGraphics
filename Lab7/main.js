import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x202638)

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 6, 13)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)

scene.add(new THREE.GridHelper(20, 20))

scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const sun = new THREE.DirectionalLight(0xffffff, 2.5)
sun.position.set(4, 6, 5)
scene.add(sun)

const pickables = []

const colors = [0xFF5733, 0x33FF57, 0x3357FF, 0xF333FF, 0xFFD700]

const geometries = [
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.SphereGeometry(0.55, 32, 16),
    new THREE.ConeGeometry(0.6, 1.3, 32),
    new THREE.CylinderGeometry(0.5, 0.5, 1.2, 32),
    new THREE.TorusGeometry(0.5, 0.18, 16, 80)
]

const heights = [0.5, 0.55, 0.65, 0.6, 0.75]

for (let i = 0; i < geometries.length; i++) {
    const material = new THREE.MeshStandardMaterial({ color: colors[i] })
    const mesh = new THREE.Mesh(geometries[i], material)

    mesh.position.set(-6 + i * 3, heights[i], 0)
    scene.add(mesh)
    pickables.push(mesh)
}

const positions = pickables.map(obj => obj.position.clone())
const scales = pickables.map(obj => obj.scale.clone())

const pointer = new THREE.Vector2()

function updatePointers(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    const px = event.clientX - rect.left
    const py = event.clientY - rect.top

    const W = rect.width
    const H = rect.height

    pointer.x = (2 * px) / W - 1
    pointer.y = 1 - (2 * py) / H
}

let selected = null
let dragging = false
const rayCaster = new THREE.Raycaster()

const settings = {
    background: '#202638',
    selectedScale: 1,
    reset() {
        for (let i = 0; i < pickables.length; i++) {
            pickables[i].position.copy(positions[i])
            pickables[i].scale.copy(scales[i])
        }

        if (selected) {
            settings.selectedScale = selected.scale.x
        } else {
            settings.selectedScale = 1
        }

        scaleController.updateDisplay()
    }
}

const gui = new GUI()

gui.addColor(settings, 'background')
    .name('Background Color')
    .onChange(value => {
        scene.background.set(value)
    })

const scaleController = gui.add(settings, 'selectedScale', 0.3, 3, 0.1)
    .name('Selected Scale')
    .onChange(value => {
        if (selected) {
            selected.scale.setScalar(value)
        }
    })

gui.add(settings, 'reset').name('Reset Objects')

renderer.domElement.addEventListener('pointerdown', (event) => {
    updatePointers(event)
    rayCaster.setFromCamera(pointer, camera)

    const hits = rayCaster.intersectObjects(pickables)

    if (selected) {
        selected.material.emissive.setHex(0x000000)
    }

    selected = hits.length > 0 ? hits[0].object : null

    if (selected) {
        selected.material.emissive.setHex(0x882200)
        dragging = true
        control.enabled = false

        settings.selectedScale = selected.scale.x
        scaleController.updateDisplay()
    }
})

const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const intersection = new THREE.Vector3()

renderer.domElement.addEventListener('pointermove', (event) => {
    if (!dragging || !selected) {
        return
    }

    updatePointers(event)
    rayCaster.setFromCamera(pointer, camera)

    if (rayCaster.ray.intersectPlane(plane, intersection)) {
        selected.position.x = intersection.x
        selected.position.z = intersection.z
    }
})

window.addEventListener('pointerup', () => {
    dragging = false
    control.enabled = true
})

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
})

function animate() {
    requestAnimationFrame(animate)
    control.update()
    renderer.render(scene, camera)
}

animate()
