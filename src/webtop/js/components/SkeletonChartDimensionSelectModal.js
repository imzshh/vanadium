/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import SelectPointsForm from '../components/SelectPointsForm';
import { Button, Radio, InputNumber, Card, message, Modal } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class SkeletonChartDimensionSelectModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            horizontalSetType: 'dimension',
            verticalSetType: 'dimension',
            horizontalFixedValue: null,
            horizontalDimension: null,
            horizontalDeviationValue: null,
            dimensionModalVisible: false,
            verticalFixedValue: null,
            verticalDimension: null,
            verticalDeviationValue: null,
            dimensionModalType: null,
        };
    }

    render() {
        let { lang, visible, params } = this.props;
        if (!params) {
            params = {};
        }
        const {
            horizontalSetType,
            horizontalFixedValue,
            horizontalDeviationValue,
            dimensionModalVisible,
            horizontalDimension,
            verticalSetType,
            verticalFixedValue,
            verticalDeviationValue,
            verticalDimension,
        } = this.state;
        const titleStyle = {
            display: 'block',
            margin: '8px',
        };
        const radioStyle = {
            display: 'inline-block',
            marginLeft: '8px',
        };
        let horizontalInputDisabled = true,
            verticalInputDisabled = true;
        if (horizontalSetType == 'dimension') {
            horizontalInputDisabled = false;
        }
        if (verticalSetType == 'dimension') {
            verticalInputDisabled = false;
        }
        let horizontalBtnTitle = lang.pointSelect,
            verticalBtnTitle = lang.pointSelect;
        if (horizontalDimension) {
            horizontalBtnTitle = horizontalDimension.name;
        }
        if (verticalDimension) {
            verticalBtnTitle = verticalDimension.name;
        }
        return (
            <ModalControl
                maskClosable={false}
                width="300px"
                title={lang.pointSelect}
                visible={visible}
                onOk={this.handleSureSet.bind(this)}
                onCancel={this.handleCancelSet.bind(this)}
            >
                <div style={titleStyle}>
                    {lang.horizontal}
                    <RadioGroup value={horizontalSetType} style={radioStyle} onChange={this.handleHorizontalSetSwitchClick.bind(this)}>
                        <RadioButton key="number1" value="number">
                            {lang.fixedValue}
                        </RadioButton>
                        <RadioButton key="dimension1" value="dimension">
                            {lang.appointDimension}
                        </RadioButton>
                    </RadioGroup>
                </div>
                <Card>
                    <ul className="v-skeleton-form-ul v-text-center" style={{ margin: '-16px' }}>
                        <li>
                            {lang.fixedValue}：
                            <InputNumber
                                disabled={!horizontalInputDisabled}
                                value={horizontalFixedValue}
                                onChange={this.handleHorizontalFixedValueChange.bind(this)}
                            />
                        </li>
                        <li>
                            {lang.appointDimension}：
                            <Button disabled={horizontalInputDisabled} onClick={this.handleShowHorizontalDimensionSelectModal.bind(this)}>
                                {horizontalBtnTitle}
                            </Button>
                        </li>
                        <li>
                            {lang.deviationValue}：
                            <InputNumber
                                disabled={horizontalInputDisabled}
                                value={horizontalDeviationValue}
                                onChange={this.handleHorizontalDeviationValueChange.bind(this)}
                            />
                        </li>
                    </ul>
                </Card>
                <div style={titleStyle}>
                    {lang.vertical}
                    <RadioGroup value={verticalSetType} style={radioStyle} onChange={this.handleVerticalSetSwitchClick.bind(this)}>
                        <RadioButton key="number2" value="number">
                            {lang.fixedValue}
                        </RadioButton>
                        <RadioButton key="dimension2" value="dimension">
                            {lang.appointDimension}
                        </RadioButton>
                    </RadioGroup>
                </div>
                <Card>
                    <ul className="v-skeleton-form-ul v-text-center" style={{ margin: '-16px' }}>
                        <li>
                            {lang.fixedValue}：
                            <InputNumber
                                disabled={!verticalInputDisabled}
                                value={verticalFixedValue}
                                onChange={this.handleVerticalFixedValueChange.bind(this)}
                            />
                        </li>
                        <li>
                            {lang.appointDimension}：
                            <Button disabled={verticalInputDisabled} onClick={this.handleShowVerticalDimensionSelectModal.bind(this)}>
                                {verticalBtnTitle}
                            </Button>
                        </li>
                        <li>
                            {lang.deviationValue}：
                            <InputNumber
                                disabled={verticalInputDisabled}
                                value={verticalDeviationValue}
                                onChange={this.handleVerticalDeviationValueChange.bind(this)}
                            />
                        </li>
                    </ul>
                </Card>
                <SelectPointsForm
                    type="radio"
                    visible={dimensionModalVisible}
                    onCancel={this.handleShowOrHideDimensionModal.bind(this)}
                    partId={params.partId}
                    onSelect={this.handleSelectedDimension.bind(this)}
                />
            </ModalControl>
        );
    }

    componentWillMount() {
        const { feature } = this.props;
        if (feature) {
            this.initPageState(feature);
        }
    }

    componentWillReceiveProps(nextProps) {
        const isUpdateForm = (nextProps.visible != this.props.visible && nextProps.visible) || nextProps.feature != this.props.feature;
        if (isUpdateForm) {
            this.initPageState(nextProps.feature);
        }
    }

    initPageState(data) {
        let options = data || {};
        this.setState({
            horizontalSetType: options.useSpecifiedValueX === true ? 'number' : 'dimension',
            verticalSetType: options.useSpecifiedValueY === true ? 'number' : 'dimension',
            horizontalFixedValue: options.specifiedValueX ? options.specifiedValueX : null,
            horizontalDimension: options.pointXId ? { key: options.pointXId, name: options.displayX } : null,
            horizontalDeviationValue: options.offsetValueX ? options.offsetValueX : null,
            verticalFixedValue: options.specifiedValueY ? options.specifiedValueY : null,
            verticalDimension: options.pointYId ? { key: options.pointYId, name: options.displayY } : null,
            verticalDeviationValue: options.offsetValueX ? options.offsetValueX : null,
        });
    }

    handleSureSet() {
        const { onShowModal, onSure, lang } = this.props;
        if (onSure) {
            const {
                horizontalSetType,
                verticalSetType,
                horizontalFixedValue,
                horizontalDimension,
                horizontalDeviationValue,
                verticalFixedValue,
                verticalDimension,
                verticalDeviationValue,
            } = this.state;
            const nominalValueX = this.getTolerancesNominalValue(horizontalDimension);
            const nominalValueY = this.getTolerancesNominalValue(verticalDimension);
            const options = {
                pointXId: horizontalDimension ? horizontalDimension.key : null,
                offsetValueX: horizontalDeviationValue || 0,
                useSpecifiedValueX: horizontalSetType == 'dimension' ? false : true,
                nominalValueX: nominalValueX,
                displayX: horizontalDimension ? horizontalDimension.name : '',
                specifiedValueX: horizontalFixedValue || 0,
                pointYId: verticalDimension ? verticalDimension.key : null,
                offsetValueY: verticalDeviationValue || 0,
                useSpecifiedValueY: verticalSetType == 'dimension' ? false : true,
                nominalValueY: nominalValueY,
                displayY: verticalDimension ? verticalDimension.name : '',
                specifiedValueY: verticalFixedValue || 0,
            };
            if (!options.pointXId && !options.useSpecifiedValueX) {
                message.error(lang.noSelectedXAxisPoint);
                return;
            }
            if (!options.pointYId && !options.useSpecifiedValueY) {
                message.error(lang.noSelectedYAxisPoint);
                return;
            }
            onSure(options);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelSet() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    getTolerancesNominalValue(dimension) {
        let nominalValue = null;
        if (dimension) {
            const tolerances = dimension.tolerances;
            if (tolerances) {
                tolerances.forEach((tolerance) => {
                    if (tolerance.get('code') == 'Nominal') {
                        nominalValue = tolerance.get('value');
                    }
                });
            }
        }
        return nominalValue;
    }

    handleHorizontalFixedValueChange(value) {
        this.setState({
            horizontalFixedValue: value,
        });
    }

    handleShowHorizontalDimensionSelectModal() {
        this.setState({
            dimensionModalType: 'x',
            dimensionModalVisible: true,
        });
    }

    handleHorizontalDeviationValueChange(value) {
        this.setState({
            horizontalDeviationValue: value,
        });
    }

    handleVerticalFixedValueChange(value) {
        this.setState({
            verticalFixedValue: value,
        });
    }

    handleShowVerticalDimensionSelectModal() {
        this.setState({
            dimensionModalType: 'y',
            dimensionModalVisible: true,
        });
    }

    handleShowOrHideDimensionModal() {
        this.setState({
            dimensionModalVisible: false,
        });
    }

    handleSelectedDimension(keys, rows = []) {
        const { dimensionModalType } = this.state;
        const row = rows[0] || {};
        if (dimensionModalType == 'x') {
            this.setState({
                dimensionModalVisible: false,
                horizontalDimension: {
                    key: row.id,
                    name: row.code,
                },
            });
        } else if (dimensionModalType == 'y') {
            this.setState({
                dimensionModalVisible: false,
                verticalDimension: {
                    key: row.id,
                    name: row.code,
                },
            });
        }
    }

    handleVerticalDeviationValueChange(value) {
        this.setState({
            verticalDeviationValue: value,
        });
    }

    handleHorizontalSetSwitchClick(e) {
        this.setState({
            horizontalSetType: e.target.value,
        });
    }

    handleVerticalSetSwitchClick(e) {
        this.setState({
            verticalSetType: e.target.value,
        });
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartDimensionSelectModal,
    stateProps: ['lang'],
    actionProps: [],
});
