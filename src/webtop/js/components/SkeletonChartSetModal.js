/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Input,InputNumber,Menu,message,Modal,Table} from 'antd';
import SkeletonChart from '../components/SkeletonChart';
import SkeletonChartDimensionSelectModal from '../components/SkeletonChartDimensionSelectModal';

class SkeletonChartSetModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: '',
            horizontalLowerValue: null,
            horizontalUpperValue: null,
            verticalLowerValue: null,
            verticalUpperValue: null,
            deviationValue: 100,
            dimensionsModalVisible: false
        };
    }

    render() {
        const {lang,visible,params} = this.props;
        const {name,horizontalLowerValue,horizontalUpperValue,verticalLowerValue,verticalUpperValue,dimensionsModalVisible,deviationValue} = this.state;
        const chartStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: '400px'
        };
        const columns = [{
            title: lang.horizontal,
            dataIndex: 'x'
        },{
            title: lang.vertical,
            dataIndex: 'y'
        }];
        const dataSource = [];
        return (
            <Modal width="700px" title={lang.skeletonChartEdit} visible={visible} onOk={this.handleSureSkeletonChartSet.bind(this)} onCancel={this.handleCancelSkeletonChartSet.bind(this)}>
                <div className="v-skeleton-chart-box">
                    <div className="v-skeleton-chart-box-left">
                        <SkeletonChart style={chartStyle} animation={false}/>
                    </div>
                    <div className="v-skeleton-chart-box-right-form">
                        <ul className="v-skeleton-form-ul">
                            <li>
                                {lang.fullName}：<Input value={name} style={{width: '100px'}} onChange={this.handleNameChange.bind(this)}/>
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
                                    <SkeletonChartDimensionSelectModal visible={dimensionsModalVisible} params={params} onShowModal={this.handleShowOrHideDimensionSelectModal.bind(this)}/>
                                </div>
                            </li>
                            <li>
                                <Table bodyStyle={{height: 200}} dataSource={dataSource} columns={columns} size='middle' scroll={{x:false,y:200}} pagination={false}/>
                            </li>
                            <li>
                                {lang.deviationValueMaximumMultiples}：<InputNumber value={deviationValue} onChange={this.handleDeviationValueChange.bind(this)}/>
                            </li>
                            <li>
                                {lang.specifiesTheHorizontalAxisNumericalRange}：
                                <InputNumber value={horizontalLowerValue} onChange={this.handleHorizontalLowerValueChange.bind(this)}/>
                                <InputNumber value={horizontalUpperValue} onChange={this.handleHorizontalUpperValueChange.bind(this)}/>
                            </li>
                            <li>
                                {lang.specifiesTheVerticalAxisNumericalRange}：
                                <InputNumber value={verticalLowerValue} onChange={this.handleVerticalLowerValueChange.bind(this)}/>
                                <InputNumber value={verticalUpperValue} onChange={this.handleVerticalUpperValueChange.bind(this)}/>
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