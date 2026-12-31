import * as THREE from '/js/threejs/three.module.js';

// The residents are represented by Komoril, the first character in the gallery.
// Use framedLandscapeMark instead of jollyMark in the layout for the alternate museum design.
export const PUBLIC_SITES = [
    { name: 'LittleResidents', title: 'ちいさな住人たち', url: 'https://little-residents.withbugs.chatgpt.site/', color: 0x65ac9e },
    { name: 'PhotoSlide', title: '写真で15パズル', url: 'https://photo-slide.withbugs.chatgpt.site/', color: 0x152f2e },
    { name: 'ArtMuseum', title: '3D美術館「もしも画家が」新館', url: 'https://muse.ai/s/3dmei-shu-guan-mosimohua-jia-ga-2-bxq6xm0txoxwxoxid/gGh0O_KqpE0dZUXLtTVRRsMS3bilX87Ips8iH-dt0kg', color: 0xfff6e6 }
];

export function roundedRectangle(width, height, radius) {
    var x = -width / 2;
    var y = -height / 2;
    var shape = new THREE.Shape();
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
}

function material(color) {
    return new THREE.MeshPhysicalMaterial({ color: color, roughness: 0.28, metalness: 0.06,
        clearcoat: 0.5, clearcoatRoughness: 0.22 });
}

function relief(shape, depth, color, z) {
    var geometry = new THREE.ExtrudeGeometry(shape, {
        depth: depth, bevelEnabled: true, bevelSize: 0.02,
        bevelThickness: 0.02, bevelSegments: 4, curveSegments: 24, steps: 1
    });
    geometry.translate(0, 0, -depth / 2);
    var mesh = new THREE.Mesh(geometry, material(color));
    mesh.position.z = z || 0;
    return mesh;
}

function polygon(points) {
    var shape = new THREE.Shape();
    points.forEach(function (point, index) {
        if (index === 0) shape.moveTo(point[0], point[1]);
        else shape.lineTo(point[0], point[1]);
    });
    shape.closePath();
    return shape;
}

function komorilMark() {
    var group = new THREE.Group();
    var mint = 0x65ac9e, trim = 0x316b64, ivory = 0xfff4db, ink = 0x102a30;
    function piece(shape, depth, color, x, y, z) {
        var part = relief(shape, depth, color);
        part.position.set(x, y, z);
        group.add(part);
        return part;
    }
    function stitch(start, control, end, radius, color) {
        var curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(...start), new THREE.Vector3(...control), new THREE.Vector3(...end));
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, radius, 8, false), material(color)));
    }

    // Keep the pointed hood, arms and slippers readable in silhouette.
    var hood = new THREE.Shape();
    hood.moveTo(-0.305, 0.575);
    hood.quadraticCurveTo(-0.32, 0.66, -0.234, 0.627);
    hood.bezierCurveTo(0.24, 0.458, 0.375, 0.335, 0.375, -0.042);
    hood.bezierCurveTo(0.375, -0.488, 0.364, -0.504, 0, -0.515);
    hood.bezierCurveTo(-0.364, -0.504, -0.375, -0.488, -0.375, -0.042);
    hood.bezierCurveTo(-0.375, 0.268, -0.273, 0.279, -0.305, 0.575);
    group.add(relief(hood, 0.092, mint));
    stitch([-0.267, 0.588, 0.067], [-0.15, 0.427, 0.067], [0.015, 0.392, 0.067], 0.009, 0xc1e2c8);

    piece(roundedRectangle(0.565, 0.395, 0.133), 0.018, trim, 0, 0.145, 0.059);
    piece(roundedRectangle(0.533, 0.36, 0.12), 0.02, ivory, 0, 0.15, 0.082);
    [-1, 1].forEach(function (side) {
        var arm = piece(roundedRectangle(0.123, 0.228, 0.061), 0.061, mint, side * 0.424, -0.165, -0.017);
        arm.rotation.z = side * 0.35;
        piece(roundedRectangle(0.208, 0.117, 0.058), 0.074, 0xf3bb8f, side * 0.174, -0.563, -0.01);
        var eye = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), material(ink));
        eye.position.set(side * 0.114, 0.17, 0.113);
        eye.scale.set(0.033, 0.046, 0.012);
        group.add(eye);
        stitch([side * 0.165, 0.099, 0.113], [side * 0.19, 0.099, 0.113],
            [side * 0.215, 0.099, 0.113], 0.014, 0xee9475);
    });
    stitch([-0.045, 0.092, 0.113], [0, 0.044, 0.113], [0.045, 0.092, 0.113], 0.014, ink);
    piece(roundedRectangle(0.428, 0.224, 0.084), 0.02, 0x529486, 0, -0.302, 0.063);
    stitch([-0.218, -0.201, 0.094], [0, -0.262, 0.094], [0.218, -0.201, 0.094], 0.012, ivory);
    return group;
}

function puzzleMark() {
    var group = new THREE.Group();
    var frame = roundedRectangle(1.2, 1.2, 0.22);
    frame.holes.push(roundedRectangle(1.04, 1.04, 0.15));
    group.add(relief(frame, 0.15, 0x152f2e));
    // No backplate: tile gaps and the lower-right cell are actual openings.
    [[-0.245, 0.245], [0.245, 0.245], [-0.245, -0.245]].forEach(function (position) {
        var tile = relief(roundedRectangle(0.425, 0.425, 0.035), 0.15, 0xdcf98c);
        tile.position.x = position[0];
        tile.position.y = position[1];
        group.add(tile);
    });
    return group;
}

function jollyMark() {
    var group = new THREE.Group();
    var ivory = 0xfff6e6, ink = 0x291f26;
    // A single cutout with relaxed arms resting along both sides.
    var body = new THREE.Shape();
    body.moveTo(0, 0.605);
    body.bezierCurveTo(0.276, 0.605, 0.347, 0.449, 0.355, 0.151);
    body.quadraticCurveTo(0.5, 0.05, 0.526, -0.085);
    body.bezierCurveTo(0.573, -0.225, 0.435, -0.295, 0.385, -0.152);
    body.quadraticCurveTo(0.388, -0.319, 0.283, -0.401);
    body.bezierCurveTo(0.301, -0.511, 0.368, -0.581, 0.227, -0.589);
    body.bezierCurveTo(0.116, -0.599, 0.112, -0.542, 0.078, -0.466);
    body.quadraticCurveTo(0, -0.48, -0.078, -0.466);
    body.bezierCurveTo(-0.112, -0.542, -0.116, -0.599, -0.227, -0.589);
    body.bezierCurveTo(-0.368, -0.581, -0.301, -0.511, -0.283, -0.401);
    body.quadraticCurveTo(-0.388, -0.319, -0.385, -0.152);
    body.bezierCurveTo(-0.435, -0.295, -0.573, -0.225, -0.526, -0.085);
    body.quadraticCurveTo(-0.5, 0.05, -0.355, 0.151);
    body.bezierCurveTo(-0.347, 0.449, -0.276, 0.605, 0, 0.605);
    group.add(relief(body, 0.11, ivory));

    // A gently arched face, glossy eyes and pink cheeks read at icon size.
    var face = new THREE.Shape();
    face.moveTo(0, 0.476);
    face.bezierCurveTo(0.203, 0.476, 0.276, 0.428, 0.276, 0.268);
    face.bezierCurveTo(0.276, 0.132, 0.186, 0.121, 0, 0.121);
    face.bezierCurveTo(-0.186, 0.121, -0.276, 0.132, -0.276, 0.268);
    face.bezierCurveTo(-0.276, 0.428, -0.203, 0.476, 0, 0.476);
    group.add(relief(face, 0.016, 0xffdfb5, 0.073));
    var sphere = new THREE.SphereGeometry(1, 20, 12);
    function oval(color, x, y, z, width, height, depth) {
        var mesh = new THREE.Mesh(sphere, material(color));
        mesh.position.set(x, y, z);
        mesh.scale.set(width, height, depth);
        group.add(mesh);
    }
    [-1, 1].forEach(function (side) {
        oval(ink, side * 0.14, 0.322, 0.101, 0.038, 0.041, 0.022);
        oval(0xffffff, side * 0.14 - 0.01, 0.334, 0.122, 0.009, 0.009, 0.004);
        oval(0xff9792, side * 0.186, 0.244, 0.101, 0.047, 0.029, 0.007);
    });
    var smile = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.048, 0.264, 0.103),
        new THREE.Vector3(0, 0.215, 0.103),
        new THREE.Vector3(0.048, 0.264, 0.103));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(smile, 16, 0.012, 8, false), material(ink)));
    return group;
}

function framedLandscapeMark() {
    var group = new THREE.Group();
    var frame = roundedRectangle(1.26, 0.96, 0.045);
    frame.holes.push(roundedRectangle(1.1, 0.8, 0.025));
    group.add(relief(frame, 0.17, 0xc58c39));
    group.add(relief(roundedRectangle(1.11, 0.81, 0.03), 0.045, 0xffeac2, -0.035));

    // Layer the sun, snow-capped peak and foothills just inside the frame.
    var sun = new THREE.Shape();
    sun.absarc(0.29, 0.163, 0.108, 0, Math.PI * 2);
    group.add(relief(sun, 0.012, 0xed4932, 0.014));
    var peak = polygon([[-0.56, -0.2], [-0.18, 0.2], [-0.055, 0.2],
        [0.43, -0.25], [-0.56, -0.25]]);
    group.add(relief(peak, 0.015, 0x275379, 0.026));
    var snow = polygon([[-0.31, 0.062], [-0.18, 0.2], [-0.055, 0.2],
        [0.11, 0.046], [-0.035, 0.091], [-0.105, 0.025], [-0.18, 0.089]]);
    group.add(relief(snow, 0.012, 0xfffdf5, 0.048));
    var hills = new THREE.Shape();
    hills.moveTo(-0.55, -0.14);
    hills.bezierCurveTo(0.02, -0.35, 0.18, 0.005, 0.55, -0.06);
    hills.lineTo(0.55, -0.4);
    hills.lineTo(-0.55, -0.4);
    hills.closePath();
    group.add(relief(hills, 0.02, 0x12665b, 0.063));
    return group;
}

function originalLogoCenter(model, name, fallback) {
    var center = new THREE.Vector3().fromArray(fallback);
    var object = model.getObjectByName(name);
    if (object && object.geometry) {
        object.geometry.computeBoundingBox();
        object.geometry.boundingBox.getCenter(center).applyMatrix4(object.matrix);
    }
    return center;
}

export function addPublicSiteLogos(model) {
    var museumPosition = originalLogoCenter(model, 'Bot', [1.26, 0.73, -2.12]);
    museumPosition.y = 0.73;
    var frontCenter = originalLogoCenter(model, 'YouTube', [0.024, 0.68, 0]);
    var rowSpacing = frontCenter.z - museumPosition.z;
    var rearDepth = museumPosition.z - rowSpacing;
    // Center the rear pair on YouTube, inside the gap between the middle sculptures.
    var rearOffset = 0.77;
    var layout = {
        ArtMuseum: { create: jollyMark, position: museumPosition },
        LittleResidents: { create: komorilMark, position: new THREE.Vector3(frontCenter.x - rearOffset, 0.73, rearDepth) },
        PhotoSlide: { create: puzzleMark, position: new THREE.Vector3(frontCenter.x + rearOffset, 0.73, rearDepth) }
    };
    // Retire the unavailable Bot before the imported model enters the scene.
    var bot = model.getObjectByName('Bot');
    if (bot) bot.removeFromParent();
    PUBLIC_SITES.forEach(function (site) {
        var slot = layout[site.name];
        var logo = new THREE.Group();
        logo.name = site.name;
        logo.userData.clickName = site.name;
        logo.userData.title = site.title;
        logo.userData.url = site.url;
        logo.position.copy(slot.position);
        logo.add(slot.create());
        model.add(logo);
    });
}
