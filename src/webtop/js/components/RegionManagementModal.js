/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { editRegion, addRegion, deleteRegion } from '../apis/regionsApi';

import ModalControl from './ModalControl';
import SelectPointsForm from '../components/SelectPointsForm';
import { Button, Row, Col, Form, Input, Menu, Collapse, message, Modal, Spin } from 'antd';
const createForm = Form.create;
const confirm = Modal.confirm;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Panel = Collapse.Panel;

class RegionManagementModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            regionManagementVisible: false,
            regionsCurrent: null,
            pointsVisible: false,
            regionList: [],
            pointList: [],
            regionName: null,
            monitoringCurrent: null,
            dimensionObj: {},
            isSavingRegion: false,
            isDeletingRegion: false,
        };
    }

    render() {
        let { lang, partId, regionVisible } = this.props;
        let { regionsCurrent, monitoringCurrent, pointsVisible, regionList, pointList, regionName, isSavingRegion, isDeletingRegion } = this.state;

        const loopRegionsList = (data) =>
            data.map((item) => {
                return <MenuItem key={item.id}>{item.name}</MenuItem>;
            });

        const pointItems = [];
        const dimensionIds = [];
        pointList &&
            pointList.forEach((item) => {
                dimensionIds.push(item.id);
                pointItems.push(<MenuItem key={item.id}>{item.code}</MenuItem>);
            });

        return (
            <ModalControl
                maskClosable={false}
                title={lang.regionManagement}
                visible={regionVisible}
                width="600px"
                footer={null}
                onCancel={this.handlerRegionManagementCancel.bind(this)}
            >
                <Spin spinning={isSavingRegion}>
                    <Form horizontal>
                        <div className="v-toolbar v-btn-list-padding ">
                            <Button type="primary" onClick={this.handlerAddRegion.bind(this)}>
                                {lang.add}
                            </Button>
                            <Button loading={isDeletingRegion} disabled={isDeletingRegion} onClick={this.handlerDeleteRegion.bind(this)}>
                                {lang.delete}
                            </Button>
                        </div>
                        <Row type="flex" justify="start" style={{ paddingLeft: '8px', paddingRight: '8px' }}>
                            <Col span="7">
                                <Collapse defaultActiveKey={['1']}>
                                    <Panel header={lang.region} key="1">
                                        <Menu selectedKeys={[regionsCurrent]} style={{ width: 300 }} onClick={this.handlerRegionsListSelect.bind(this)}>
                                            {loopRegionsList(regionList)}
                                        </Menu>
                                    </Panel>
                                </Collapse>
                            </Col>
                            <Col span="17">
                                <Row type="flex" justify="start">
                                    <Col span="3" offset="1">
                                        {lang.regionName}
                                    </Col>
                                    <Col span="20">
                                        <Input type="text" value={regionName} onChange={this.handleRegionNameChange.bind(this)} />
                                    </Col>
                                </Row>
                                <Row type="flex" justify="start" style={{ marginTop: '5px' }}>
                                    <Col span="3" offset="1">
                                        {lang.monitoring}
                                    </Col>
                                    <Col span="14">
                                        <Collapse defaultActiveKey={['1']}>
                                            <Panel header={lang.monitoringName} key="1">
                                                <div className="v-region-mgr-menu">
                                                    <Menu selectedKeys={[monitoringCurrent]} onClick={this.handlerMonitoringSelect.bind(this)}>
                                                        {pointItems}
                                                    </Menu>
                                                </div>
                                            </Panel>
                                        </Collapse>
                                        <Button style={{ marginTop: '5px', marginBottom: '10px' }} onClick={this.handlerSubmit.bind(this)}>
                                            {lang.save}
                                        </Button>
                                    </Col>
                                    <Col span="5" offset="1">
                                        <Row>
                                            <Button style={{ width: '100%' }} onClick={this.handleAddPoint.bind(this)}>
                                                {lang.pointSelect}
                                            </Button>
                                            <SelectPointsForm
                                                visible={pointsVisible}
                                                value={dimensionIds}
                                                onCancel={this.handleDisplayModal.bind(this)}
                                                partId={partId}
                                                onSelect={this.handleSelectedPoints.bind(this)}
                                            />
                                        </Row>
                                        <Row style={{ marginTop: '5px' }}>
                                            <Button style={{ width: '100%' }} onClick={this.handlerRemovePoint.bind(this)}>
                                                {lang.remove}
                                            </Button>
                                        </Row>
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                    </Form>
                </Spin>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.handlerGetRegionsAndPoints();
    }

    componentDidUpdate(nextProps, nextState) {
        const isUpadte = nextState.regionsCurrent != this.state.regionsCurrent || nextProps.partId != this.props.partId || nextProps.parts != this.props.parts;
        if (isUpadte) {
            this.handlerGetRegionsAndPoints();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectedPoints(selectedKeys, selectedPoints) {
        const { pointList } = this.state;
        const points = pointList ? [].concat(pointList) : [];
        selectedPoints.forEach((item) => {
            let index = this.handleGetPointsIndex(points, item.id);
            if (index === -1) {
                points.push(item);
            }
        });
        this.setState({
            pointsVisible: false,
            pointList: points,
        });
    }

    handleRegionNameChange(e) {
        this.setState({
            regionName: e.target.value,
        });
    }

    handleAddPoint() {
        this.setState({
            pointsVisible: true,
        });
    }

    handleDisplayModal() {
        this.setState({
            pointsVisible: false,
        });
    }

    handlerAddRegion() {
        this.setState({
            monitoringCurrent: '',
            regionsCurrent: '',
            pointList: '',
        });
    }

    handlerGetRegionsAndPoints() {
        const { parts, partId } = this.props;
        const { regionsCurrent } = this.state;
        const dimensionObj = this.getDimensionData();
        const part = parts && partId && parts.getById(partId);
        const regions = part && part.get('regions');
        let regionList = [];
        let pointList = [];
        let regionName = '';

        regions &&
            regions.forEach((region) => {
                let regionObj = {
                    id: region.get('id'),
                    name: region.get('name'),
                };
                regionList.push(regionObj);
                if (regionsCurrent == region.get('id')) {
                    regionName = region.get('code');
                    let dimensionIdsOfRegion = region.get('dimensionIds');
                    dimensionIdsOfRegion &&
                        dimensionIdsOfRegion.forEach((dimensionId) => {
                            const currentDimension = dimensionObj['dimension_' + dimensionId];
                            if (currentDimension) {
                                let featureName = currentDimension.code;
                                let pointObj = {
                                    code: featureName,
                                    id: dimensionId,
                                };
                                pointList.push(pointObj);
                            }
                        });
                }
            });

        this.setState({
            regionList: regionList,
            pointList: pointList,
            regionName: regionName,
        });
    }

    getDimensionData() {
        const { parts, partId } = this.props;
        const part = parts && partId && parts.getById(partId);
        const dimensions = part && part.get('dimensions');

        const dimensionObj = {};
        dimensions &&
            dimensions.forEach((item) => {
                dimensionObj['dimension_' + item.get('id')] = {
                    code: item.get('code'),
                };
            });
        return dimensionObj;
    }

    handlerSubmit() {
        const { partId, lang, setError, getModelDetailRequest } = this.props;
        const { regionsCurrent, pointList, regionName, isSavingRegion } = this.state;
        if (isSavingRegion) {
            return;
        }
        const points = pointList ? [].concat(pointList) : [];
        let dimensionIds = [];

        points &&
            points.forEach((point) => {
                dimensionIds.push(point.id);
            });

        let region = {
            id: regionsCurrent,
            modelId: partId,
            code: regionName,
            name: regionName,
            description: '',
            subRegions: [],
            dimensionIds: dimensionIds,
        };

        this.setState(
            {
                isSavingRegion: true,
            },
            () => {
                this.saveRegionSetting(region);
            },
        );
    }

    handlerRemovePoint() {
        const { monitoringCurrent, pointList } = this.state;
        const exitPoints = pointList ? [].concat(pointList) : [];
        if (monitoringCurrent) {
            let index = this.handleGetPointsIndex(exitPoints, monitoringCurrent);
            if (index !== -1) {
                exitPoints.splice(index, 1);
                this.setState({
                    pointList: exitPoints,
                });
            }
        }
    }

    handleGetPointsIndex(points, key) {
        let len = points.length,
            i = 0;
        for (i; i < len; i++) {
            if (points[i].id == key) {
                return i;
            }
        }
        return -1;
    }

    handlerDeleteRegion() {
        let { lang } = this.props;
        let regionId = this.state.regionsCurrent;
        if (this.state.isDeletingRegion) {
            return;
        }
        if (regionId) {
            confirm({
                title: lang.confirmDeleteRegion,
                onOk: () => {
                    this.setState(
                        {
                            isDeletingRegion: true,
                        },
                        () => {
                            this.deleteSelectedRegion(regionId);
                        },
                    );
                },
                onCancel() {},
            });
        } else {
            message.error(lang.selectDeleteObject);
        }
    }

    handlerRegionManagementCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handlerRegionsListSelect(e) {
        this.setState({
            pointList: '',
            regionsCurrent: e.key,
        });
    }

    handlerMonitoringSelect(e) {
        this.setState({
            monitoringCurrent: e.key,
        });
    }

    saveRegionSetting(region) {
        const { lang, setError, getModelDetailRequest } = this.props;
        if (!region.id) {
            addRegion({ region: region })
                .then(({ response, body }) => {
                    if (this.isMountedFlag) {
                        return body.region.id + '';
                    }
                })
                .then((regionId) => {
                    if (this.isMountedFlag) {
                        getModelDetailRequest({ modelId: region.modelId }, () => {
                            if (this.isMountedFlag) {
                                message.success(lang.addSuccessfully);
                                this.setState({
                                    regionsCurrent: regionId,
                                    isSavingRegion: false,
                                });
                            }
                        });
                    }
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        setError(err);
                        this.setState({
                            isSavingRegion: false,
                        });
                    }
                });
        } else {
            editRegion({ region: region, regionId: region.id })
                .then(({ response, body }) => {})
                .then(() => {
                    if (this.isMountedFlag) {
                        getModelDetailRequest({ modelId: region.modelId }, () => {
                            if (this.isMountedFlag) {
                                message.success(lang.editSuccessfully);
                                this.setState({
                                    isSavingRegion: false,
                                });
                            }
                        });
                    }
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        setError(err);
                        this.setState({
                            isSavingRegion: false,
                        });
                    }
                });
        }
    }

    deleteSelectedRegion(regionId) {
        const { lang, partId, setError, getModelDetailRequest } = this.props;
        deleteRegion(regionId)
            .then(({ response, body }) => {})
            .then(() => {
                if (this.isMountedFlag) {
                    getModelDetailRequest({ modelId: partId }, () => {
                        if (this.isMountedFlag) {
                            message.success(lang.deletedSuccessfully);
                            this.setState({
                                regionsCurrent: null,
                                monitoringCurrent: null,
                                isDeletingRegion: false,
                            });
                        }
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                    this.setState({
                        isDeletingRegion: false,
                    });
                }
            });
    }
}
RegionManagementModal = createForm()(RegionManagementModal);
export default reduxUtility.connectComponent({
    component: RegionManagementModal,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
