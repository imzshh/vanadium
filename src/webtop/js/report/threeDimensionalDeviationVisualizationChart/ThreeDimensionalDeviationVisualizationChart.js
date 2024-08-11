/**
 * Created by benyue.liu on 2017/7/20.
 */
import React, { Component } from 'react';
import ReactDom from 'react-dom';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as THREE from 'three';

class ThreeDimensionalDeviationVisualizationChart extends Component {
    constructor(props) {
        super(props);
        const { theta, phi, cameraDistance } = props.chartConfig || {};

        this.mouseDownPosition = {
            x: 0,
            y: 0,
        };

        this.colorGreen = 0x00ff00;
        this.colorOrange = 0xffff00;
        this.colorRed = 0xff0000;
        this.colorGray = 0x808080;

        this.pointSize = 0.01;
        this.cameraDistance = cameraDistance || 10;
        this.ratio = 0.002;
        this.mouseMoveSpeed = 1;
        this.theta = theta || 0;
        this.phi = phi || 0;
        this.isMouseDown = false;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
    }

    render() {
        if (this.props.componentState == 'archived') {
            return null;
        }

        const { width = 400, height = 300 } = this.props.chartConfig || {};
        return <canvas ref="cv" width={width} height={height}></canvas>;
    }

    componentDidMount() {
        const { dataStatus, componentState, onLoaded, dataSource } = this.props;
        const { DataSourceName } = this.props.params || {};
        this.setLoadDataTimeout();
        if (DataSourceName) {
            if (dataStatus != 100) {
                if (componentState != 'export' && componentState != 'archived') {
                    dataSource && this.initCanvas();
                } else {
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        } else {
            if (componentState == 'export' || componentState == 'archived') {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        const { dataStatus, isListenEvent, chartConfig = {} } = this.props;
        const nextConfig = nextProps.chartConfig || {};
        return (
            dataStatus != nextProps.dataStatus ||
            isListenEvent != nextProps.isListenEvent ||
            chartConfig.width != nextConfig.width ||
            chartConfig.height != nextConfig.height ||
            chartConfig.regionId != nextConfig.regionId
        );
    }

    componentDidUpdate(nextProps) {
        const { dataSource, dataStatus, componentState, onLoaded, chartConfig, params } = this.props;
        const nextConfig = nextProps.chartConfig || {};
        const isRerender = chartConfig.width != nextConfig.width || chartConfig.height != nextConfig.height;
        const isUpdateData = chartConfig.regionId != nextConfig.regionId || params.DataSourceName != nextProps.params.DataSourceName;
        if (nextProps.dataStatus != dataStatus && dataStatus != 100) {
            if (componentState != 'export' && componentState != 'archived') {
                dataSource && this.initCanvas();
            } else {
                if (this.isRenderedComponent) {
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        } else {
            if (componentState != 'export' && componentState != 'archived') {
                if (isUpdateData) {
                    dataSource && this.initCanvas();
                } else {
                    isRerender && this.reRenderCanvas();
                }
            }
        }
    }

    setLoadDataTimeout() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            }, timeout);
        }
    }

    removeLoadDataTimeout() {
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    reRenderCanvas() {
        let cameraRate = 4 / 3;
        const { width, height } = this.props.chartConfig || {};

        if (width != null && height) {
            cameraRate = width / height;
        }

        this.camera && (this.camera.aspect = cameraRate);

        this.scene.add(this.camera);

        this.renderer && this.renderer.setSize(width, height, true);

        this.renderCanvas();
    }

    renderCanvas() {
        const scene = this.scene;
        const camera = this.camera;
        this.renderer && this.renderer.render(scene, camera);
    }

    onDocumentMouseDown(event) {
        const { isListenEvent } = this.props;
        if (!isListenEvent) {
            return;
        }
        const mouseDownPosition = this.mouseDownPosition;
        mouseDownPosition.x = event.clientX;
        mouseDownPosition.y = event.clientY;
        this.mouseDownPosition = mouseDownPosition;
        this.isMouseDown = true;
    }

    onDocumentMouseUp(event) {
        const { isListenEvent } = this.props;
        if (!isListenEvent) {
            return;
        }
        this.isMouseDown = false;
        this.theta -= (event.clientX - this.mouseDownPosition.x) * this.mouseMoveSpeed;
        this.phi += (event.clientY - this.mouseDownPosition.y) * this.mouseMoveSpeed;
        this.phi = Math.max(-180, Math.min(this.phi, 180));
        const { onCameraPosition } = this.props;
        onCameraPosition && onCameraPosition(this.theta, this.phi, this.cameraDistance);
    }

    // 处理摄像机移动
    onDocumentMouseMove(event) {
        const { isListenEvent } = this.props;
        if (!isListenEvent) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();

        if (!this.isMouseDown) {
            return;
        }

        let clientTheta = this.theta - (event.clientX - this.mouseDownPosition.x) * this.mouseMoveSpeed;
        let clientPhi = (event.clientY - this.mouseDownPosition.y) * this.mouseMoveSpeed + this.phi;
        clientPhi = Math.max(-180, Math.min(clientPhi, 180));
        let radious = this.cameraDistance;

        const camera = this.camera;
        camera.position.x = radious * Math.sin((clientTheta * Math.PI) / 360) * Math.cos((clientPhi * Math.PI) / 360);
        camera.position.y = radious * Math.sin((clientPhi * Math.PI) / 360);
        camera.position.z = radious * Math.cos((clientTheta * Math.PI) / 360) * Math.cos((clientPhi * Math.PI) / 360);
        camera.lookAt(new THREE.Vector3(0, 0, 0));
        this.camera = camera;

        this.renderCanvas();
    }

    // 处理放大缩小
    onDocumentMouseWheel(event) {
        const { isListenEvent } = this.props;
        if (!isListenEvent) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();

        let theta = this.theta;
        let phi = this.phi;
        let delta = event.deltaY;
        this.cameraDistance += delta * 0.01;
        if (this.cameraDistance < 0) {
            this.cameraDistance = 0;
        }
        let radious = this.cameraDistance;

        const camera = this.camera;
        camera.position.x = radious * Math.sin((theta * Math.PI) / 360) * Math.cos((phi * Math.PI) / 360);
        camera.position.y = radious * Math.sin((phi * Math.PI) / 360);
        camera.position.z = radious * Math.cos((theta * Math.PI) / 360) * Math.cos((phi * Math.PI) / 360);
        camera.lookAt(new THREE.Vector3(0, 0, 0));
        this.camera = camera;

        this.renderCanvas();

        const { onCameraPosition } = this.props;
        onCameraPosition && onCameraPosition(this.theta, this.phi, this.cameraDistance);
    }

    addPoint(scene, position, size, color) {
        if (!color) {
            color = 0xccc;
        }
        const ratio = this.ratio;
        const geometry = new THREE.OctahedronGeometry(size, 3);
        const material = new THREE.MeshPhongMaterial({ color: color });
        const cube = new THREE.Mesh(geometry, material);
        cube.position.set(position.x * ratio, position.y * ratio, position.z * ratio);
        scene.add(cube);
    }

    //获取有效的偏差值
    getValidDeviation(featureX, featureY, featureZ) {
        const deviations = [];
        if (featureX && featureX.deviation) {
            const deviationX = this.setDeviationLevel(featureX.deviation, featureX.upperTol, featureX.lowerTol);
            deviations.push(Math.abs(deviationX));
        }
        if (featureY && featureY.deviation) {
            const deviationY = this.setDeviationLevel(featureY.deviation, featureY.upperTol, featureY.lowerTol);
            deviations.push(Math.abs(deviationY));
        }
        if (featureZ && featureZ.deviation) {
            const deviationZ = this.setDeviationLevel(featureZ.deviation, featureZ.upperTol, featureZ.lowerTol);
            deviations.push(Math.abs(deviationZ));
        }
        let validDeviation;
        if (deviations.length) {
            validDeviation = Math.max.apply(this, deviations);
        }
        return validDeviation;
    }

    addCubes() {
        this.scene.remove();
        const pointsDistribution = {
            levelOne: 0,
            levelTwo: 0,
            levelThree: 0,
            levelFour: 0,
            levelFive: 0,
            levelSix: 0,
        };
        let features = this.getFeaturesToRender();

        var minPos = { x: 0, y: 0, z: 0 };
        var maxPos = { x: 0, y: 0, z: 0 };
        for (var featureCode in features) {
            let feature = features[featureCode];
            if (feature.X && feature.Y && feature.Z) {
                if (feature.X.nominal < minPos.x) {
                    minPos.x = feature.X.nominal;
                }
                if (feature.Y.nominal < minPos.y) {
                    minPos.y = feature.Y.nominal;
                }
                if (feature.Z.nominal < minPos.z) {
                    minPos.z = feature.Z.nominal;
                }

                if (feature.X.nominal > maxPos.x) {
                    maxPos.x = feature.X.nominal;
                }
                if (feature.Y.nominal > maxPos.y) {
                    maxPos.y = feature.Y.nominal;
                }
                if (feature.Z.nominal > maxPos.z) {
                    maxPos.z = feature.Z.nominal;
                }
            }
        }

        var centerPos = {
            x: (maxPos.x + minPos.x) / 2,
            y: (maxPos.y + minPos.y) / 2,
            z: (maxPos.z + minPos.z) / 2,
        };

        for (let featureCode in features) {
            let feature = features[featureCode];
            if (feature.X && feature.Y && feature.Z) {
                let color = this.colorGreen;

                let maxDeviation = this.getValidDeviation(feature.X, feature.Y, feature.Z);
                if (maxDeviation != null) {
                    if (
                        feature.X.deviation < feature.X.lowerTol ||
                        feature.X.deviation > feature.X.upperTol ||
                        feature.Y.deviation < feature.Y.lowerTol ||
                        feature.Y.deviation > feature.Y.upperTol ||
                        feature.Z.deviation < feature.Z.lowerTol ||
                        feature.Z.deviation > feature.Z.upperTol
                    ) {
                        color = this.colorRed;
                        switch (maxDeviation) {
                            case 0.03:
                                ++pointsDistribution.levelTwo;
                                break;
                            case 0.035:
                                ++pointsDistribution.levelThree;
                                break;
                            case 0.04:
                                ++pointsDistribution.levelFour;
                                break;
                            case 0.045:
                                ++pointsDistribution.levelFive;
                                break;
                        }
                    } else {
                        maxDeviation = this.pointSize * 2;
                        ++pointsDistribution.levelOne;
                    }
                } else {
                    color = this.colorGray;
                    maxDeviation = this.pointSize * 2;
                    ++pointsDistribution.levelSix;
                }
                const pointX = feature.X.nominal - centerPos.x;
                const pointY = feature.Y.nominal - centerPos.y;
                const pointZ = feature.Z.nominal - centerPos.z;
                this.addPoint(
                    this.scene,
                    {
                        x: pointX,
                        y: pointY,
                        z: pointZ,
                    },
                    maxDeviation,
                    color,
                );
            }
        }
        return pointsDistribution;
    }

    extractDimensionCode(dimensionCode) {
        const pos = dimensionCode.indexOf('[');
        const featureCode = dimensionCode.substr(0, pos);
        const dimensionCategory = dimensionCode.substr(pos + 1, 1);
        return {
            featureCode: featureCode,
            dimensionCategory: dimensionCategory,
        };
    }

    getFeaturesToRender() {
        const { dataSource } = this.props;
        let features = {};
        dataSource &&
            dataSource.forEach((metric) => {
                if (!metric.dimension || !metric.dimension.code) {
                    return;
                }
                var dimension = this.extractDimensionCode(metric.dimension.code);
                dimension.nominal = metric.dimension.nominal;
                dimension.upperTol = metric.dimension.upperTol;
                dimension.lowerTol = metric.dimension.lowerTol;
                dimension.actual = metric.actual;
                dimension.deviation = metric.deviation;

                let feature = features[dimension.featureCode];
                if (!feature) {
                    feature = features[dimension.featureCode] = {};
                }
                feature[dimension.dimensionCategory] = dimension;
            });
        return features;
    }

    setCameraPosition() {
        const radious = this.cameraDistance;
        const theta = this.theta;
        const phi = this.phi;
        const cameraPositionX = radious * Math.sin((theta * Math.PI) / 360) * Math.cos((phi * Math.PI) / 360);
        const cameraPositionY = radious * Math.sin((phi * Math.PI) / 360);
        const cameraPositionZ = radious * Math.cos((theta * Math.PI) / 360) * Math.cos((phi * Math.PI) / 360);
        return { x: cameraPositionX, y: cameraPositionY, z: cameraPositionZ };
    }

    addDirectionalLight(x, y, z, color, intensity) {
        const directionalLight = new THREE.DirectionalLight(color, intensity);
        directionalLight.position.set(x, y, z);
        this.scene && this.scene.add(directionalLight);
    }

    hasWebGLRenderingContext(canvas) {
        try {
            return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }

    initCanvas() {
        const that = this;
        const canvas = ReactDom.findDOMNode(this.refs.cv);
        canvas.onmousedown = this.onDocumentMouseDown.bind(this);
        canvas.onmousemove = this.onDocumentMouseMove.bind(this);
        canvas.onmouseup = this.onDocumentMouseUp.bind(this);
        canvas.onmousewheel = this.onDocumentMouseWheel.bind(this);

        this.scene = new THREE.Scene();
        const scene = this.scene;
        scene.add(new THREE.AmbientLight(0x999999));
        this.addDirectionalLight(0, 10, 0, 0xffffff, 1);

        let cameraRate = 4 / 3;
        const { width, height } = this.props.chartConfig || {};
        if (width != null && height) {
            cameraRate = width / height;
        }
        const camera = new THREE.PerspectiveCamera(45, cameraRate, 0.1, 1000);
        const { x = 0, y = -10, z = 0 } = this.setCameraPosition() || {};
        camera.position.set(x, y, z);
        camera.lookAt(new THREE.Vector3(0, 0, 0));
        this.camera = camera;
        scene.add(camera);

        const pointsDistribution = this.addCubes();

        // var floor = new THREE.Mesh(
        //     new THREE.PlaneGeometry(20, 20, 20, 20),
        //     new THREE.MeshLambertMaterial({ color: 0xcccccc, wireframe: false })
        // );
        // floor.position.y = minPos.y * this.ratio;
        // floor.rotation.x = Math.PI * 0.5;

        // var axisHelper = new THREE.AxisHelper();
        // scene.add(axisHelper);

        if (this.hasWebGLRenderingContext(canvas)) {
            this.renderer = new THREE.WebGLRenderer({
                canvas: canvas,
            });
        } else {
            scene.background = new THREE.Color(0xffffff);
            this.renderer = new THREE.CanvasRenderer({
                canvas: canvas,
            });
        }
        this.renderer.setClearColor(0xffffff); // white
        this.renderer.render(scene, camera);

        const { onLegend } = this.props;
        onLegend && onLegend(pointsDistribution);

        // 缩放一个对象
        function scale(obj, rate) {
            obj.scale.set(rate, rate, rate);
        }

        // 裁剪一个对象
        function trim(geometry) {
            console.log('trim geometry: ', geometry);

            if (geometry instanceof THREE.Group) {
                geometry.children.forEach(function (item) {
                    trim(item);
                });
                return;
            } else if (geometry instanceof THREE.Mesh) {
                trim(geometry.geometry);
                return;
            }

            var minX = Infinity;
            var minY = Infinity;
            var minZ = Infinity;
            var maxX = -Infinity;
            var maxY = -Infinity;
            var maxZ = -Infinity;
            geometry.vertices.forEach(function (vector) {
                if (vector.x < minX) {
                    minX = vector.x;
                }
                if (vector.x > maxX) {
                    maxX = vector.x;
                }

                if (vector.y < minY) {
                    minY = vector.y;
                }
                if (vector.y > maxY) {
                    maxY = vector.y;
                }
                if (vector.z < minZ) {
                    minZ = vector.z;
                }
                if (vector.z > maxZ) {
                    maxZ = vector.z;
                }
            });

            var centerX = minX + (maxX - minX) / 2;
            var centerY = minY + (maxY - minY) / 2;
            var centerZ = minZ + (maxZ - minZ) / 2;

            console.log(centerX, centerY, centerZ);
            var boundary = Math.max(
                Math.abs(maxX - centerX),
                Math.abs(maxY - centerY),
                Math.abs(maxZ - centerZ),
                Math.abs(minX - centerX),
                Math.abs(minY - centerY),
                Math.abs(minZ - centerZ),
            );
            console.log(boundary);

            //movePosition(geometry.boundingBox.min, centerX, centerY, centerZ);
            //movePosition(geometry.boundingBox.max, centerX, centerY, centerZ);
            moveVector(geometry.boundingSphere.center, centerX, centerY, centerZ);

            scaleVector(geometry.boundingSphere.center, 1 / boundary);

            geometry.vertices.forEach(function (vector) {
                moveVector(vector, centerX, centerY, centerZ);
                scaleVector(vector, 1 / boundary);
            });
        }

        function moveVector(vector, x, y, z) {
            vector.x -= x;
            vector.y -= y;
            vector.z -= z;
        }

        function scaleVector(vector, rate) {
            vector.x *= rate;
            vector.y *= rate;
            vector.z *= rate;
        }

        function onProgress() {
            console.log('onProgress', arguments);
        }

        function onError() {
            console.log('onError', arguments);
        }
    }

    setDeviationLevel(deviation, specUpper, specLower) {
        let deviationLevelValue = null;
        const pointSize = this.pointSize;
        if (specUpper != null && specUpper < deviation) {
            const diffValue = deviation - specUpper;
            if (0 < diffValue && diffValue <= 0.5) {
                deviationLevelValue = 3 * pointSize;
            } else if (0.5 < diffValue && diffValue <= 1) {
                deviationLevelValue = 3.5 * pointSize;
            } else if (1 < diffValue && diffValue <= 1.5) {
                deviationLevelValue = 4 * pointSize;
            } else if (1.5 < diffValue) {
                deviationLevelValue = 4.5 * pointSize;
            }
        } else {
            if (specLower != null && specLower > deviation) {
                const diffValue = specLower - deviation;
                if (0 < diffValue && diffValue <= 0.5) {
                    deviationLevelValue = 3 * pointSize;
                } else if (0.5 < diffValue && diffValue <= 1) {
                    deviationLevelValue = 3.5 * pointSize;
                } else if (1 < diffValue && diffValue <= 1.5) {
                    deviationLevelValue = 4 * pointSize;
                } else if (1.5 < diffValue) {
                    deviationLevelValue = 4.5 * pointSize;
                }
            }
        }
        return deviationLevelValue;
    }
}

export default reduxUtility.connectComponent({
    component: ThreeDimensionalDeviationVisualizationChart,
    stateProps: ['lang'],
    actionProps: [],
});
