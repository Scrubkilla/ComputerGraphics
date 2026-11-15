
import * as THREE from 'three'
import { PLYLoader } from 'three/examples/jsm/Addons.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

const aspect = window.innerWidth / window.innerHeight

const perspective = new THREE.PerspectiveCamera(75, aspect, 0.1, 100)
perspective.position.set(2, 2, 12)
perspective.lookAt(0, 0, 0)
scene.add(perspective)

const size = 8
const orthographic = new THREE.OrthographicCamera(
    -size * aspect,
    size * aspect,
    size,
    -size,
    0.1,
    100
)
orthographic.position.set(0, 0, 12)
orthographic.lookAt(0, 0, 0)
scene.add(orthographic)

const angledCamera = new THREE.PerspectiveCamera(75, aspect, 0.1, 100)
angledCamera.position.set(12, 5, 8)
angledCamera.lookAt(0, 0, 0)
scene.add(angledCamera)

const cameras = [perspective, orthographic, angledCamera]
const cameraNames = [
    'Perspective',
    'Orthographic',
    'Angled Perspective'
]

let current = 0

console.log('Active:', cameraNames[current])

addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault()

        current = (current + 1) % cameras.length

        console.log('Active:', cameraNames[current])
    }
})

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const ambient = new THREE.AmbientLight(0xffffff, 0.5)

const directional = new THREE.DirectionalLight(0xffffff, 2.5)
directional.position.set(5, 10, 5)

scene.add(ambient, directional)

const depths = [-2, 0, 2]
const colors = [0xff5555, 0x55ff55, 0x5555ff]
const xPositions = [-3, 0, 3]

new PLYLoader().load('models/3D.ply', (geo) => {
    geo.center()

    for (let i = 0; i < 3; i++) {
        const material = new THREE.MeshStandardMaterial({
            color: colors[i],
            roughness: 0.5,
            side: THREE.DoubleSide
        })

        const mesh = new THREE.Mesh(geo, material)

        mesh.scale.setScalar(0.02)
        mesh.rotation.x = Math.PI / 2
        mesh.position.set(xPositions[i], 0, depths[i])

        scene.add(mesh)
    }
})

window.addEventListener('resize', () => {
    const newAspect = window.innerWidth / window.innerHeight

    perspective.aspect = newAspect
    perspective.updateProjectionMatrix()

    angledCamera.aspect = newAspect
    angledCamera.updateProjectionMatrix()

    orthographic.left = -size * newAspect
    orthographic.right = size * newAspect
    orthographic.updateProjectionMatrix()

    renderer.setSize(window.innerWidth, window.innerHeight)
})

function animate() {
    requestAnimationFrame(animate)
    renderer.render(scene, cameras[current])
}

animate()
