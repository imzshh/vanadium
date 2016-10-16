/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Input,InputNumber,Checkbox,Menu,message,Modal,Table} from 'antd';
import SkeletonChart from '../components/SkeletonChart';
import SkeletonChartDimensionSelectModal from '../components/SkeletonChartDimensionSelectModal';

class SkeletonChartSetModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: '',
            horizontalLowerValue: null,
            horizontalUpperValue: null,
            horizontalChecked: false,
            verticalLowerValue: null,
            verticalUpperValue: null,
            verticalChecked: false,
            deviationValue: 100,
            components: [],
            dimensionsModalVisible: false
        };
    }

    render() {
        const {lang,visible,params} = this.props;
        const {name,horizontalLowerValue,horizontalUpperValue,verticalLowerValue,verticalUpperValue,dimensionsModalVisible,deviationValue,
                horizontalChecked,verticalChecked,components} = this.state;
        const chartStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: '400px'
        };
        const columns = [{
            title: lang.horizontal,
            dataIndex: 'featureX'
        },{
            title: lang.vertical,
            dataIndex: 'featureY'
        }];
        const dataSource = [];
        if(components && components.length){
            components.forEach(component => {
                const features = component.componentConfig.features;
                if(features && features.length){
                    features.forEach(feature => {
                        const dimensionObj = {
                            key: `x_${feature.pointXId}_y_${feature.pointYId}`,
                            featureX: feature.displayX,
                            featureY: feature.displayY
                        };
                        dataSource.push(dimensionObj);
                    });
                }
            });
        }
        return (
            <Modal width="700px" title={lang.skeletonChartEdit} visible={visible} onOk={this.handleSureSkeletonChartSet.bind(this)} onCancel={this.handleCancelSkeletonChartSet.bind(this)}>
                <div className="v-skeleton-chart-box">
                    <div className="v-skeleton-chart-box-left">
                        <SkeletonChart style={chartStyle} data={components} animation={false}/>
                    </div>
                    <div className="v-skeleton-chart-box-right-form">
                        <ul className="v-skeleton-form-ul">
                            <li>
                                {lang.fullName}：<Input value={name} style={{width: '200px'}} onChange={this.handleNameChange.bind(this)}/>
                            </li>
                            <li>
                                {lang.monitoring}
                            </li>
                            <li>
                                <div className="v-toolbar">
                                    <Button onClick={this.handleShowDimensionsSelectModalClick.bind(this)}>{lang.add}</Button>
                                    <Button>{lang.delete}</Button>
                                    <Button>{lang.moveUp}</Button>
                                    <Button>{lang.moveDown}</Button>
                                    <SkeletonChartDimensionSelectModal visible={dimensionsModalVisible} params={params}
                                                                       onShowModal={this.handleShowOrHideDimensionSelectModal.bind(this)}/>
                                </div>
                            </li>
                            <li>
                                <Table bodyStyle={{height: 200}} dataSource={dataSource} columns={columns} size='middle' scroll={{x:false,y:200}} pagination={false}/>
                            </li>
                            <li>
                                {lang.deviationValueMaximumMultiples}：<InputNumber value={deviationValue} onChange={this.handleDeviationValueChange.bind(this)}/>
                            </li>
                            <li>
                                <Checkbox checked={horizontalChecked} style={{display: 'inline-block'}} onChange={this.handleHorizontalAutoRangeChange.bind(this)}>
                                    {lang.specifiesTheHorizontalAxisNumericalRange}：
                                </Checkbox>
                                <InputNumber value={horizontalLowerValue} disabled={horizontalChecked} onChange={this.handleHorizontalLowerValueChange.bind(this)}/>
                                <InputNumber value={horizontalUpperValue} disabled={horizontalChecked} onChange={this.handleHorizontalUpperValueChange.bind(this)}/>
                            </li>
                            <li>
                                <Checkbox checked={verticalChecked} style={{display: 'inline-block'}} onChange={this.handleVerticalAutoRangeChange.bind(this)}>
                                    {lang.specifiesTheVerticalAxisNumericalRange}：
                                </Checkbox>
                                <InputNumber value={verticalLowerValue} disabled={verticalChecked} onChange={this.handleVerticalLowerValueChange.bind(this)}/>
                                <InputNumber value={verticalUpperValue} disabled={verticalChecked} onChange={this.handleVerticalUpperValueChange.bind(this)}/>
                            </li>
                            <li>
                                <div className='v-btn'>
                                    <div className="v-query-btn">
                                        <Button>{lang.selectBackGroundImage}</Button>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            const components = data.detail.components;
            this.setState({
                name: data.name,
                components: components,
                horizontalLowerValue: components[0].axisXMin,
                horizontalUpperValue: components[0].axisXMax,
                horizontalChecked: components[0].axisXAutoRange,
                verticalLowerValue: components[0].axisYMin,
                verticalUpperValue: components[0].axisYMax,
                verticalChecked: components[0].axisYAutoRange,
                deviationValue: components[0].deviationScaleTimes
            });
        }
    }

    componentDidMount(){

    }

    handleNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handleDeviationValueChange(value){
        this.setState({
            deviationValue: value
        });
    }

    handleShowDimensionsSelectModalClick(){
        this.setState({
            dimensionsModalVisible: true
        });
    }

    handleShowOrHideDimensionSelectModal(visible){
        this.setState({
            dimensionsModalVisible: visible
        });
    }

    handleHorizontalAutoRangeChange(e){
        this.setState({
            horizontalChecked: e.target.checked
        });
    }

    handleVerticalAutoRangeChange(e){
        this.setState({
            verticalChecked: e.target.checked
        });
    }

    handleHorizontalLowerValueChange(value){
        this.setState({
            horizontalLowerValue: value
        });
    }

    handleHorizontalUpperValueChange(value){
        this.setState({
            horizontalUpperValue: value
        });
    }

    handleVerticalLowerValueChange(value){
        this.setState({
            verticalLowerValue: value
        });
    }

    handleVerticalUpperValueChange(value){
        this.setState({
            verticalUpperValue: value
        });
    }

    handleSureSkeletonChartSet(){
        const {onShowModal,onSure} = this.props;
        const {} = this.state;
        if(onSure){
            onSure()
        }
        if(onShowModal){
            onShowModal();
        }
    }

    handleCancelSkeletonChartSet(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartSetModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});