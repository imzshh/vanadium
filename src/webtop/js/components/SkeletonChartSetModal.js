/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
import { Button, Input, InputNumber, Checkbox, Menu, message, Modal, Table } from 'antd';
import ModalControl from './ModalControl';
import SkeletonChart from '../components/SkeletonChart';
import SkeletonChartDimensionSelectModal from '../components/SkeletonChartDimensionSelectModal';
import uuid from 'node-uuid';

class SkeletonChartSetModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            name: '',
            axisXMin: null,
            axisXMax: null,
            axisXAutoRange: false,
            axisYMin: null,
            axisYMax: null,
            axisYAutoRange: false,
            deviationScaleTimes: 100,
            components: [],
            features: [],
            backgroundImageBase64Data: '',
            imageWidth: 0,
            imageHeight: 0,
            dimensionsModalVisible: false,
            isAddDimension: false,
            selectedDimensionIndex: null,
        };
    }

    render() {
        const { lang, visible, params } = this.props;
        const {
            name,
            axisXMin,
            axisXMax,
            axisYMin,
            axisYMax,
            dimensionsModalVisible,
            deviationScaleTimes,
            isAddDimension,
            axisXAutoRange,
            axisYAutoRange,
            components,
            features,
            backgroundImageBase64Data,
            selectedDimensionIndex,
        } = this.state;
        const chartStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            height: components && components.length ? components[0].height : 500,
            width: components && components.length ? components[0].width : 500,
        };
        const columns = [
            {
                title: lang.horizontal,
                dataIndex: 'featureX',
                width: '50%',
            },
            {
                title: lang.vertical,
                dataIndex: 'featureY',
                width: '50%',
            },
        ];
        const dataSource = [];
        let selectedDimensionRow = null;
        if (features && features.length) {
            features.forEach((feature, index) => {
                if (selectedDimensionIndex == index) {
                    selectedDimensionRow = feature;
                }
                let featureX = feature.displayX,
                    featureY = feature.displayY;
                if (feature.useSpecifiedValueX) {
                    featureX = feature.specifiedValueX;
                } else {
                    if (feature.offsetValueX) {
                        featureX =
                            parseInt(feature.offsetValueX, 10) < 0
                                ? `${feature.displayX}${feature.offsetValueX}`
                                : `${feature.displayX}+${feature.offsetValueX}`;
                    }
                }
                if (feature.useSpecifiedValueY) {
                    featureY = feature.specifiedValueY;
                } else {
                    if (feature.offsetValueY) {
                        featureY =
                            parseInt(feature.offsetValueY, 10) < 0
                                ? `${feature.displayY}${feature.offsetValueY}`
                                : `${feature.displayY}+${feature.offsetValueY}`;
                    }
                }
                const dimensionObj = {
                    key: index,
                    featureX: featureX,
                    featureY: featureY,
                };
                const itemObj = Object.assign({}, feature, dimensionObj);
                dataSource.push(itemObj);
            });
        }
        const upLoadImgBtnStyle = {
            position: 'relative',
            width: '280px',
            margin: '0 auto',
            display: 'block',
        };
        const selectImgInputStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: '280px',
            opacity: 0,
        };
        const chartSet = {
            deviationScaleTimes,
            features,
            backgroundImageBase64Data,
            axisXMin,
            axisXMax,
            axisYMin,
            axisYMax,
            axisXAutoRange,
            axisYAutoRange,
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { y: 200 },
                bodyStyle: { height: 200 },
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                width="850px"
                title={lang.skeletonChartEdit}
                visible={visible}
                onOk={this.handleSureSkeletonChartSet.bind(this)}
                onCancel={this.handleCancelSkeletonChartSet.bind(this)}
            >
                <div className="v-skeleton-chart-box">
                    <div className="v-skeleton-chart-box-left">
                        <SkeletonChart style={chartStyle} isEdit={true} chartSet={chartSet} animation={false} />
                    </div>
                    <div className="v-skeleton-chart-box-right-form">
                        <ul className="v-skeleton-form-ul">
                            <li style={{ marginLeft: '8px' }}>
                                {lang.name}：<Input value={name} style={{ width: '200px' }} onChange={this.handleNameChange.bind(this)} />
                            </li>
                            <li style={{ marginLeft: '8px' }}>{lang.monitoring}</li>
                            <li style={{ marginLeft: '8px' }}>
                                <div className="v-toolbar">
                                    <Button onClick={this.handleShowDimensionsSelectModalClick.bind(this)}>{lang.add}</Button>
                                    <Button onClick={this.handleEditSelectedDimensionRow.bind(this)}>{lang.edit}</Button>
                                    <Button onClick={this.handleDeleteSelectedDimensionRow.bind(this)}>{lang.delete}</Button>
                                    <Button onClick={this.handleMoveUpClick.bind(this)}>{lang.moveUp}</Button>
                                    <Button onClick={this.handleMoveDownClick.bind(this)}>{lang.moveDown}</Button>
                                    <SkeletonChartDimensionSelectModal
                                        visible={dimensionsModalVisible}
                                        params={params}
                                        onSure={this.handleSureDimensionData.bind(this)}
                                        feature={isAddDimension ? null : selectedDimensionRow}
                                        onShowModal={this.handleShowOrHideDimensionSelectModal.bind(this)}
                                    />
                                </div>
                            </li>
                            <li>
                                <Table
                                    {...tableParams}
                                    size="middle"
                                    style={{ height: 240 }}
                                    pagination={false}
                                    rowClassName={this.settingRowStyle.bind(this)}
                                    onRowClick={this.handleSelectDimensionRowData.bind(this)}
                                />
                            </li>
                            <li style={{ marginLeft: '8px' }}>
                                {lang.deviationValueMagnification}：
                                <InputNumber value={deviationScaleTimes} onChange={this.handleDeviationValueChange.bind(this)} />
                            </li>
                            <li style={{ marginLeft: '8px' }}>
                                <Checkbox checked={axisXAutoRange} style={{ display: 'inline-block' }} onChange={this.handleAxisXAutoRangeChange.bind(this)}>
                                    {lang.specifiesTheHorizontalAxisNumericalRange}:
                                </Checkbox>
                                <InputNumber
                                    value={axisXMin}
                                    style={{ width: '70px' }}
                                    disabled={!axisXAutoRange}
                                    onChange={this.handleAxisXMinChange.bind(this)}
                                />
                                <InputNumber
                                    value={axisXMax}
                                    style={{ width: '70px', marginLeft: '8px' }}
                                    disabled={!axisXAutoRange}
                                    onChange={this.handleAxisXMaxChange.bind(this)}
                                />
                            </li>
                            <li style={{ marginLeft: '8px' }}>
                                <Checkbox checked={axisYAutoRange} style={{ display: 'inline-block' }} onChange={this.handleAxisYAutoRangeChange.bind(this)}>
                                    {lang.specifiesTheVerticalAxisNumericalRange}:
                                </Checkbox>
                                <InputNumber
                                    value={axisYMin}
                                    style={{ width: '70px' }}
                                    disabled={!axisYAutoRange}
                                    onChange={this.handleAxisYMinChange.bind(this)}
                                />
                                <InputNumber
                                    value={axisYMax}
                                    style={{ width: '70px', marginLeft: '8px' }}
                                    disabled={!axisYAutoRange}
                                    onChange={this.handleAxisYMaxChange.bind(this)}
                                />
                            </li>
                            <li>
                                <Button style={upLoadImgBtnStyle}>
                                    {lang.selectBackGroundImage}
                                    <input type="file" style={selectImgInputStyle} onChange={this.handleUploadImageClick.bind(this)} />
                                </Button>
                            </li>
                        </ul>
                    </div>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.initFormSetting(data);
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { repositories, listRepositories } = this.props;
        if (!repositories || !repositories.length) {
            listRepositories();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps) {
        const { data, visible } = nextProps;
        if (visible != this.props.visible && visible) {
            this.initFormSetting(data);
        }
    }

    initFormSetting(data) {
        if (data) {
            const components = data.detail.components;
            const config = components && components.length ? components[0].componentConfig : {};
            const features = config.features ? config.features : [];
            this.setState({
                name: data.name,
                components: components,
                features: features,
                axisXMin: config.axisXMin,
                axisXMax: config.axisXMax,
                axisXAutoRange: config.axisXAutoRange,
                axisYMin: config.axisYMin,
                axisYMax: config.axisYMax,
                backgroundImageBase64Data: config.backgroundImageBase64Data,
                axisYAutoRange: config.axisYAutoRange,
                deviationScaleTimes: config.deviationScaleTimes,
            });
        } else {
            this.setState({
                name: '',
                axisXMin: null,
                axisXMax: null,
                axisXAutoRange: false,
                axisYMin: null,
                axisYMax: null,
                axisYAutoRange: false,
                deviationScaleTimes: 100,
                components: [],
                features: [],
                backgroundImageBase64Data: '',
                selectedDimensionIndex: null,
            });
        }
    }

    handleUploadImageClick(e) {
        const { repositories, setError } = this.props;
        let f = e.target.files[0];
        let ireg = /image\/.*/i;
        if (f.type.match(ireg)) {
            uploadUtility.uploadImage(f, repositories, (err, data) => {
                if (err) {
                    setError && setError(err);
                    return false;
                }
                this.setState({
                    backgroundImageBase64Data: data.imgData,
                    imageWidth: data.width,
                    imageHeight: data.height,
                });
            });
        }
    }

    handleEditSelectedDimensionRow() {
        this.setState({
            isAddDimension: false,
            dimensionsModalVisible: true,
        });
    }

    handleSelectDimensionRowData(row, index) {
        this.setState({
            selectedDimensionIndex: index,
        });
    }

    settingRowStyle(value) {
        const { selectedDimensionIndex } = this.state;
        let className = '';
        if (selectedDimensionIndex == value.key) {
            className = 'v-table-tr';
        }
        return className;
    }

    handleDeleteSelectedDimensionRow() {
        const { selectedDimensionIndex, features } = this.state;
        if (selectedDimensionIndex == null) {
            return;
        }
        const newList = [].concat(features);
        newList.splice(selectedDimensionIndex, 1);
        this.setState({
            selectedDimensionIndex: null,
            features: newList,
        });
    }

    handleMoveUpClick() {
        this.featureMoveUpOrDown('up');
    }

    handleMoveDownClick() {
        this.featureMoveUpOrDown('down');
    }

    featureMoveUpOrDown(type) {
        const { features } = this.state;
        let index = this.state.selectedDimensionIndex;
        if (index != null && features && features.length > 1) {
            let newList = [].concat(features);
            if (type == 'up' && index != null && index > 0) {
                newList[index] = features[index - 1];
                newList[index - 1] = features[index];
                index--;
            } else if (type == 'down' && index < features.length - 1) {
                newList[index + 1] = features[index];
                newList[index] = features[index + 1];
                index++;
            }
            this.setState({
                selectedDimensionIndex: index,
                features: newList,
            });
        }
    }

    handleSureDimensionData(data) {
        const { features, selectedDimensionIndex, isAddDimension } = this.state;
        let newList = [];
        if (features && features.length) {
            newList = [].concat(features);
        }
        if (!isAddDimension && (selectedDimensionIndex || selectedDimensionIndex === 0)) {
            newList[selectedDimensionIndex] = data;
        } else {
            newList.push(data);
        }
        this.setState({
            features: newList,
        });
    }

    sureSkeletonChartSetData() {
        const { data, params, lang } = this.props;
        const {
            name,
            components,
            features,
            axisXMin,
            axisXMax,
            axisXAutoRange,
            imageWidth,
            imageHeight,
            axisYMin,
            axisYMax,
            axisYAutoRange,
            deviationScaleTimes,
            backgroundImageBase64Data,
        } = this.state;
        if (!name) {
            message.error(lang.noSettingName);
            return;
        }
        const component = components && components.length ? components[0] : {};
        let componentId = uuid.v1();
        if (data) {
            componentId = data.detail.components[0].id;
        }
        const report = {
            targetType: 'part',
            targetId: params.partId,
            category: 'SkeletonChartReport',
            name: name,
            detail: {
                components: [
                    {
                        id: componentId,
                        left: component.left || 10,
                        top: component.top || 10,
                        width: imageWidth || component.width || 500,
                        height: imageHeight || component.height || 500,
                        zIndex: 0,
                        componentType: 'SkeletonChart',
                        componentConfig: {
                            partId: params.partId,
                            features: features,
                            axisXAutoRange: axisXAutoRange,
                            axisXMin: axisXMin,
                            axisXMax: axisXMax,
                            axisYAutoRange: axisYAutoRange,
                            axisYMin: axisYMin,
                            axisYMax: axisYMax,
                            deviationScaleTimes: deviationScaleTimes,
                            backgroundImageBase64Data: backgroundImageBase64Data,
                            backgroundImageStretch: backgroundImageBase64Data ? true : false,
                        },
                        subComponents: [],
                    },
                ],
            },
        };
        if (data) {
            report.id = data.id;
        }
        return report;
    }

    handleNameChange(e) {
        this.setState({
            name: e.target.value,
        });
    }

    handleDeviationValueChange(value) {
        this.setState({
            deviationScaleTimes: value,
        });
    }

    handleShowDimensionsSelectModalClick() {
        this.setState({
            isAddDimension: true,
            dimensionsModalVisible: true,
        });
    }

    handleShowOrHideDimensionSelectModal(visible) {
        this.setState({
            dimensionsModalVisible: visible,
        });
    }

    handleAxisXAutoRangeChange(e) {
        this.setState({
            axisXAutoRange: e.target.checked,
        });
    }

    handleAxisYAutoRangeChange(e) {
        this.setState({
            axisYAutoRange: e.target.checked,
        });
    }

    handleAxisXMinChange(value) {
        this.setState({
            axisXMin: value,
        });
    }

    handleAxisXMaxChange(value) {
        this.setState({
            axisXMax: value,
        });
    }

    handleAxisYMinChange(value) {
        this.setState({
            axisYMin: value,
        });
    }

    handleAxisYMaxChange(value) {
        this.setState({
            axisYMax: value,
        });
    }

    handleSureSkeletonChartSet() {
        const { onSure } = this.props;
        const options = this.sureSkeletonChartSetData();
        if (!options) {
            return;
        }
        if (onSure) {
            onSure(options);
        }
    }

    handleCancelSkeletonChartSet() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal();
        }
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartSetModal,
    stateProps: ['lang', 'repositories'],
    actionProps: ['setError', 'listRepositories'],
});
