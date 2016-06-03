/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Table,Row,Col,Input,Card,message} from 'antd';

import SampleSettingBox from '../components/SampleSettingBox';
import ControlChart from '../components/ControlChart';
import FeatureTree from  '../components/FeatureTree';
import ControlChartSetBox from '../components/ControlChartSetBox';

import * as controlChartApi from '../apis/controlChartApi';

class ControlChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleSettings: {
                limit:  50
            },
            controlChartModes: 'Average-Range',
            subGroupCapacity: 5,
            dimensionId: '',
            controlCharts: null,
            visible: false,
            subGroup: null
        };
    }

    render() {

        let {lang,regions,features} = this.props;
        let {controlCharts,controlChartModes,subGroupCapacity,sampleSettings,subGroup,visible} = this.state;
        let controlChartSettings = {
            controlChartModes: controlChartModes,
            subGroupCapacity: subGroupCapacity
        };
        let model = this.getModel(this.props);
        let selectedRegionId = reduxUtility.getRegionId(this.props);
        if(model){
            regions = model.get("regions");
            features =  model.get("features");
        }
        let dataSource = [];
        let sampleCount = '',value = '',subGroupCode = '';
        if(subGroup){
            let metrics = subGroup.metrics;
            subGroupCode = subGroup.name;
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
                obj.value = item.deviation;
                dataSource.push(obj);
            });
        }

        const columns = [{
            title: lang.measuringValue,
            dataIndex: 'value',
            width:"20%",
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

        console.log('controlCharts', controlCharts)
        return (
            <Row type="flex" justify="start">
                <Col span="7">
                    <Card title={lang.sampleSet}>
                        <SampleSettingBox data={sampleSettings} onSubmitData={this.queryFeaturesList.bind(this)} />
                    </Card>
                    <Card>
                        <ControlChartSetBox data={controlChartSettings} onListeningForm={this.getChangeControlChartSetBoxValue.bind(this)}/>
                    </Card>
                    <Card title={lang.pointSelect}>
                        <FeatureTree  lang={lang} selectedRegionId={selectedRegionId} regions={regions} features={features} onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}/>
                    </Card>
                </Col>
                <Col span="16" offset="1">
                    <ControlChart lang={lang} data={controlCharts} onDbClick={this.getChartPointMessage.bind(this)}/>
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
                        <Table columns={columns} dataSource={dataSource} pagination={false} scroll={{x: true,y:200}} bordered></Table>
                    </Modal>
                </Col>
            </Row>
        )
    }

    componentWillReceiveProps(nextProps) {
        let modelId = reduxUtility.getModelId(nextProps);
        if(!modelId){
            return;
        }
        const {models} = nextProps;
        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
    }

    componentWillUpdate(nextProps, nextState) {
        let isUpdate = nextState.sampleSettings != this.state.sampleSettings ||
            nextState.controlChartModes != this.state.controlChartModes ||
            nextState.dimensionId != this.state.dimensionId;

        if(!isUpdate){
            return;
        }
        let {dimensionId,sampleSettings,controlChartModes,subGroupCapacity} = nextState;
        if(dimensionId){
            let options = {
                limit: sampleSettings.limit,
                measuredAtFrom: sampleSettings.measuredAtFrom || '',
                measuredAtTo: sampleSettings.measuredAtTo || '',
                controlChartModes: controlChartModes,
                subGroupCapacity: subGroupCapacity,
                dimensionId: dimensionId
            };
            this.getControlChartsData(options);
        }else{
            let {lang} = nextProps;
            message.error(lang.noPointSelect);
        }
    }

    getModel(nowProps){
        let modelId = reduxUtility.getModelId(nowProps);
        if(!modelId){
            return;
        }
        const {models} = nowProps;
        const model = models.getById(modelId);
        return model;
    }

    handleCancelModal(){
        this.setState({
            visible: false,
            subGroup: null
        });
    }

    queryFeaturesList(values){
        let {sampleSettings} = this.state;
        let isFormUpdate = sampleSettings.limit != values.limit ||
                            sampleSettings.measuredAtFrom != values.measuredAtFrom ||
                            sampleSettings.measuredAtTo != values.measuredAtTo;
        if(!isFormUpdate){
            return;
        }
        let option = {
            limit: values.limit,
            measuredAtFrom: values.measuredAtFrom,
            measuredAtTo: values.measuredAtTo
        };
        this.setState({
            sampleSettings: option
        });
    }

    getControlChartsData(options){
        controlChartApi.getControlChartsData(options).then(({response,body}) => {
            this.setState({
                controlCharts: body.controlCharts
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getChartPointMessage(value){
        this.setState({
            visible: value.visible,
            subGroup: value.subGroup
        });
    }

    getChangeControlChartSetBoxValue(values){
        this.setState({
            controlChartModes: values.controlChartModes,
            subGroupCapacity: values.subGroupCapacity
        });
    }

    handleFeatureSelect(key){
        if(!key || !key.length){
            return;
        }
        let array = key[0].split("_");
        if(array[0] != "dimension"){
            return;
        }
        let dimensionId = array[1];
        this.setState({
            dimensionId: dimensionId
        });
    }
}

export default reduxUtility.connectComponent({
    component: ControlChartPage,
    stateProps: [
        'appState',
        'lang',
        'models',
        'features',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});
