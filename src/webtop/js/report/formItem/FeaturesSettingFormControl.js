/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import { Button, Icon, Modal, Table } from 'antd';
import ModalControl from '../../components/ModalControl';
import SkeletonChartDimensionSelectModal from '../../components/SkeletonChartDimensionSelectModal';

class FeaturesSettingFormControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
            selectedDimensionIndex: null,
            isAddDimension: false,
            dimensionsModalVisible: false,
            features: props.value,
        };
    }

    render() {
        const { lang, params, disabled } = this.props;
        const { modalVisible, isAddDimension, dimensionsModalVisible, features, selectedDimensionIndex } = this.state;
        let btnTitle = lang.pointSelect;
        let selectedDimensionRow = null;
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
            <div className="v-display-inline">
                <ModalControl
                    title={lang.monitoring}
                    visible={modalVisible}
                    onOk={this.handleSureDimensionSetting.bind(this)}
                    onCancel={this.handleCloseSettingModal.bind(this)}
                >
                    <div>
                        <div className="v-toolbar" style={{ padding: '5px 8px' }}>
                            <Button onClick={this.handleAddDimensionItem.bind(this)}>{lang.add}</Button>
                            <Button onClick={this.handleEditSelectedDimensionRow.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handleDeleteSelectedDimensionRow.bind(this)}>{lang.delete}</Button>
                            <Button onClick={this.handleMoveUpClick.bind(this)}>{lang.moveUp}</Button>
                            <Button onClick={this.handleMoveDownClick.bind(this)}>{lang.moveDown}</Button>
                            <SkeletonChartDimensionSelectModal
                                visible={dimensionsModalVisible}
                                params={params}
                                onSure={this.handleSureDimensionData.bind(this)}
                                feature={isAddDimension ? null : selectedDimensionRow}
                                onShowModal={this.handleHideDimensionSelectModal.bind(this)}
                            />
                        </div>
                        <div>
                            <Table
                                {...tableParams}
                                size="middle"
                                style={{ height: 240 }}
                                pagination={false}
                                rowClassName={this.settingRowStyle.bind(this)}
                                onRowClick={this.handleSelectDimensionRowData.bind(this)}
                            />
                        </div>
                    </div>
                </ModalControl>
                <Button style={{ position: 'relative' }} disabled={disabled || false} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className={features && features.length ? 'v-report-icon-btn' : 'v-hide-div'} onClick={this.handleCancelPartId.bind(this)}>
                    <Icon type="close-circle-o" />
                </span>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        const { modalVisible, dimensionsModalVisible, selectedDimensionIndex } = this.state;
        return (
            nextProps.value != value ||
            nextProps.disabled != disabled ||
            nextState.modalVisible != modalVisible ||
            nextState.dimensionsModalVisible != dimensionsModalVisible ||
            nextState.selectedDimensionIndex != selectedDimensionIndex
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleShowModalClick() {
        this.setState({
            modalVisible: true,
        });
    }

    handleCloseSettingModal() {
        this.setState({
            modalVisible: false,
        });
    }

    handleSureDimensionSetting() {
        this.setState(
            {
                modalVisible: false,
            },
            () => {
                const { onChange } = this.props;
                const { features } = this.state;
                onChange && onChange(features);
            },
        );
    }

    handleSureDimensionData(data) {
        const { features, selectedDimensionIndex, isAddDimension } = this.state;
        let newList = [];
        if (features && features.length) {
            newList = [].concat(features);
        }
        if (!isAddDimension && selectedDimensionIndex != null) {
            newList[selectedDimensionIndex] = data;
        } else {
            newList.push(data);
        }
        this.setState({
            features: newList,
            dimensionsModalVisible: false,
        });
    }

    handleHideDimensionSelectModal() {
        this.setState({
            dimensionsModalVisible: false,
        });
    }

    handleCancelPartId() {
        const { onChange } = this.props;
        onChange && onChange('');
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

    handleAddDimensionItem() {
        this.setState({
            isAddDimension: true,
            dimensionsModalVisible: true,
        });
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
}

export default reduxUtility.connectComponent({
    component: FeaturesSettingFormControl,
    stateProps: ['lang'],
    actionProps: [],
});
