/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Table,Row,Col,Input,message} from 'antd';

import SampleSettingBox from '../components/SampleSettingBox';
import ControlChart from '../components/ControlChart';
import FeaturesBox from  '../components/FeaturesBox';
import ControlChartSetBox from '../components/ControlChartSetBox';

import {getControlChartsData} from '../apis/controlChartApi';

class ControlChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            SampleSettingData:{
                limit:  50,
                measuredAtFrom: '',
                measuredAtTo: ''
            },
            ControlChartSetData:{
                controlChartModes: 'Average-Range',
                subGroupCapacity: 5
            },
            dimensionId: '',
            listenFormChange: false,
            searchValue: '',
            controlChartData: [],
            visible: false,
            subGroup: null,
            subGroupCode: ''
        };
    }

    render() {

        let {lang} = this.props;
        let {searchValue,controlChartData,ControlChartSetData,SampleSettingData,subGroup,visible,subGroupCode} = this.state;
        let dataSource = [];
        let sampleCount = '',value = '';
        if(subGroup){
            let metrics = subGroup.metrics;
            sampleCount = metrics.length;
            value = subGroup.value;
            metrics.forEach(item => {
                let obj = {};
                let date = item.time;
                let dateArray = date.split("T");
                let dateTime = dateArray[1].split(".");
                obj.time = dateArray[0] + ' ' + dateTime[0];
                obj.code = item.cycle.code;
                obj.key = item.cycleId;
                obj.value = item.value;
                dataSource.push(obj);
            });
        }

        const columns = [{
            title: lang.measuringValue,
            dataIndex: 'value',
            width:"25%",
            key: 'value'
        }, {
            title: lang.measuringTime,
            dataIndex: 'time',
            width:"30%",
            key: 'time'
        }, {
            title: lang.sampleCode,
            dataIndex: 'code',
            width:"25%",
            key: 'code'
        }];
        return (
            <Row type="flex" justify="start">
                <Col span="8">
                    <SampleSettingBox data={SampleSettingData} onSubmitData={this.queryFeaturesList.bind(this)} onListeningForm={this.getChangeSampleSettingBoxValue.bind(this)}/>
                    <ControlChartSetBox data={ControlChartSetData} onListeningForm={this.getChangeControlChartSetBoxValue.bind(this)}/>
                    <Row><Input id="largeInput" size="large" placeholder="搜索" onChange={this.handleSearchChanged.bind(this)}/></Row>
                    <FeaturesBox searchValue={searchValue} onSelected={this.handleFeatureSelect.bind(this)}/>
                </Col>
                <Col span="16">
                    <ControlChart lang={lang} data={controlChartData} onDbClick={this.getChartPointMessage.bind(this)}/>
                    <Modal footer={[]} visible={visible} onCancel={this.handleCancelModal.bind(this)}>
                        <Row style={{marginBottom:"1em"}}>
                            <Col span="8">
                                {lang.value}:{value}
                            </Col>
                            <Col span="8">
                                {lang.subGroupCode}:{subGroupCode}
                            </Col>
                            <Col span="8">
                                {lang.samplesCount}:{sampleCount}
                            </Col>
                        </Row>
                        <Table columns={columns} dataSource={dataSource} pagination={false} scroll={{y:200}} bordered></Table>
                    </Modal>
                </Col>
            </Row>
        )
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextState.SampleSettingData != this.state.SampleSettingData ||
                nextState.ControlChartSetData != this.state.ControlChartSetData ||
                nextState.dimensionId != this.state.dimensionId ||
                nextState.visible != this.state.visible;
    }

    componentDidUpdate() {
        let {dimensionId,SampleSettingData,ControlChartSetData} = this.state;
        if(dimensionId){
            let options = {
                limit: SampleSettingData.limit,
                measuredAtFrom: SampleSettingData.measuredAtFrom || '',
                measuredAtTo: SampleSettingData.measuredAtTo || '',
                controlChartModes: ControlChartSetData.controlChartModes,
                subGroupCapacity: ControlChartSetData.subGroupCapacity,
                dimensionId: dimensionId
            };
            this.getControlChartsData(options);
        }else{
            let {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    handleCancelModal(){
        this.setState({
            visible: false,
            subGroup: null,
            subGroupCode: ''
        });
    }

    queryFeaturesList(values){
        let options = {
            limit: values.limit,
            measuredAtFrom: values.measuredAtFrom || '',
            measuredAtTo: values.measuredAtTo || ''
        }
        this.setState({
            SampleSettingData: options
        });
    }

    getControlChartsData(options){
        getControlChartsData(options).then(({response,body}) => {
            this.setState({
                controlChartData: body.controlCharts
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getChangeSampleSettingBoxValue(props,fields){
        console.log("props",props);
        console.log("fields",fields);
    }

    getChartPointMessage(value){
        this.setState({
            visible: value.visible,
            subGroup: value.subGroup,
            subGroupCode: value.subGroupCode
        });
    }

    getChangeControlChartSetBoxValue(values){
        this.setState({
            ControlChartSetData: values
        });
    }

    handleFeatureSelect(key){
        let dimensionId = '';
        if(key&&key.length){
            let array = key[0].split("_");
            dimensionId = array[1];
        }
        this.setState({
            dimensionId: dimensionId
        });
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value
        });
    }
}

export default reduxUtility.connectComponent({
    component: ControlChartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
