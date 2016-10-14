/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Input,Radio,InputNumber,Card,message,Modal,Table} from 'antd';
import SelectPointsForm from '../components/SelectPointsForm';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class SkeletonChartDimensionSelectModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            horizontalSetType: 'dimension',
            verticalSetType: 'dimension',
            horizontalFixedValue: null,
            horizontalDimension: null,
            horizontalDeviationValue: null,
            horizontalDimensionModalVisible: false,
            verticalFixedValue: null,
            verticalDimension: null,
            verticalDeviationValue: null,
            verticalDimensionModalVisible: false
        };
    }

    render(){
        let {lang,visible,params} = this.props;
        if(!params){
            params = {};
        }
        const {horizontalSetType,horizontalFixedValue,horizontalDeviationValue,horizontalDimensionModalVisible,horizontalDimension,
                verticalSetType,verticalFixedValue,verticalDeviationValue,verticalDimensionModalVisible,verticalDimension} = this.state;
        const radioStyle = {
            display:'inline-block',
            marginLeft:'8px'
        };
        let horizontalInputDisabled = true,verticalInputDisabled = true;
        if(horizontalSetType == 'dimension'){
            horizontalInputDisabled = false;
        }
        if(verticalSetType == 'dimension'){
            verticalInputDisabled = false;
        }
        let horizontalBtnTitle = lang.pointSelect,verticalBtnTitle = lang.pointSelect;
        if(horizontalDimension){
            horizontalBtnTitle = horizontalDimension.code;
        }
        if(verticalDimension){
            verticalBtnTitle = verticalDimension.code;
        }
        const horizontalTitleHtml = <div>
            {lang.horizontal}
            <RadioGroup value={horizontalSetType} style={radioStyle}
                        onChange={this.handleHorizontalSetSwitchClick.bind(this)}>
                <RadioButton key="number1" value='number'>{lang.fixedValue}</RadioButton>
                <RadioButton key="dimension1" value='dimension'>{lang.appointDimension}</RadioButton>
            </RadioGroup>
        </div>;
        const verticalTitleHtml = <div>
            {lang.vertical}
            <RadioGroup value={verticalSetType} style={radioStyle}
                        onChange={this.handleVerticalSetSwitchClick.bind(this)}>
                <RadioButton key="number2" value='number'>{lang.fixedValue}</RadioButton>
                <RadioButton key="dimension2" value='dimension'>{lang.appointDimension}</RadioButton>
            </RadioGroup>
        </div>;
        return (
            <Modal width="300px" title={lang.pointSelect} visible={visible} onOk={this.handleSureSet.bind(this)} onCancel={this.handleCancelSet.bind(this)}>
                <Card title={horizontalTitleHtml}>
                    <ul className="v-skeleton-form-ul" style={{margin: '-16px'}}>
                        <li>
                            {lang.fixedValue}：<InputNumber disabled={!horizontalInputDisabled} value={horizontalFixedValue} onChange={this.handleHorizontalFixedValueChange.bind(this)}/>
                        </li>
                        <li>
                            {lang.appointDimension}：<Button disabled={horizontalInputDisabled} onClick={this.handleShowHorizontalDimensionSelectModal.bind(this)}>{horizontalBtnTitle}</Button>
                        </li>
                        <li>
                            {lang.deviationValue}：<InputNumber disabled={horizontalInputDisabled} value={horizontalDeviationValue} onChange={this.handleHorizontalDeviationValueChange.bind(this)}/>
                        </li>
                    </ul>
                    <SelectPointsForm pointsVisible={horizontalDimensionModalVisible} lang={lang} onShowModal={this.handleShowOrHideHorizontalDimensionModal.bind(this)}
                                      partId={params.partId} onSelectRow={this.handleSelectedHorizontalDimension.bind(this)}/>
                </Card>
                <Card title={verticalTitleHtml}>
                    <ul className="v-skeleton-form-ul" style={{margin: '-16px'}}>
                        <li>
                            {lang.fixedValue}：<InputNumber disabled={!verticalInputDisabled} value={verticalFixedValue} onChange={this.handleVerticalFixedValueChange.bind(this)}/>
                        </li>
                        <li>
                            {lang.appointDimension}：<Button disabled={verticalInputDisabled} onClick={this.handleShowVerticalDimensionSelectModal.bind(this)}>{verticalBtnTitle}</Button>
                        </li>
                        <li>
                            {lang.deviationValue}：<InputNumber disabled={verticalInputDisabled} value={verticalDeviationValue} onChange={this.handleVerticalDeviationValueChange.bind(this)}/>
                        </li>
                    </ul>
                    <SelectPointsForm pointsVisible={verticalDimensionModalVisible} lang={lang} onShowModal={this.handleShowOrHideVerticalDimensionModal.bind(this)}
                                      partId={params.partId} onSelectRow={this.handleSelectedVerticalDimension.bind(this)}/>
                </Card>
            </Modal>
        )
    }

    handleSureSet(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleCancelSet(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleHorizontalFixedValueChange(value){
        this.setState({
            horizontalFixedValue: value
        });
    }

    handleShowHorizontalDimensionSelectModal(){
        this.setState({
            horizontalDimensionModalVisible: true
        });
    }

    handleSelectedHorizontalDimension(data){
        this.setState({
            horizontalDimension: data
        });
    }

    handleShowOrHideHorizontalDimensionModal(visible){
        this.setState({
            horizontalDimensionModalVisible: visible
        });
    }

    handleHorizontalDeviationValueChange(value){
        this.setState({
            horizontalDeviationValue: value
        });
    }

    handleVerticalFixedValueChange(value){
        this.setState({
            verticalFixedValue: value
        });
    }

    handleShowVerticalDimensionSelectModal(){
        this.setState({
            verticalDimensionModalVisible: true
        });
    }

    handleShowOrHideVerticalDimensionModal(visible){
        this.setState({
            verticalDimensionModalVisible: visible
        });
    }

    handleSelectedVerticalDimension(data){
        this.setState({
            verticalDimension: data
        });
    }

    handleVerticalDeviationValueChange(value){
        this.setState({
            verticalDeviationValue: value
        });
    }

    handleHorizontalSetSwitchClick(e){
        this.setState({
            horizontalSetType: e.target.value
        });
    }

    handleVerticalSetSwitchClick(e){
        this.setState({
            verticalSetType: e.target.value
        });
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartDimensionSelectModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});