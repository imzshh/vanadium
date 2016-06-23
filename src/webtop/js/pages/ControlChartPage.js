/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Table,Row,Col,Form,Input,Button,Card,message} from 'antd';

import ControlChart from '../components/ControlChart';
import FeatureTree from  '../components/FeatureTree';
import ControlChartSetBox from '../components/ControlChartSetBox';
import SamplesSettingModal from '../components/SamplesSettingModal';

import * as controlChartApi from '../apis/controlChartApi';

const createForm = Form.create;

class ControlChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleVisible: false,
            SamplesSettingModal: createForm()(SamplesSettingModal),
            sampleContent: '',

            sampleSettings: {},
            controlChartModes: '',
            subGroupCapacity: '',
            controlCharts: null,
            visible: false,
            subGroup: null
        };
    }

    render() {

        let {lang} = this.props;
        let {controlCharts,subGroup,visible,sampleVisible,sampleContent,SamplesSettingModal} = this.state;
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
            width:80,
            key: 'value'
        }, {
            title: lang.measuringTime,
            dataIndex: 'time',
            width:120,
            key: 'time'
        }, {
            title: lang.sampleCode,
            dataIndex: 'code',
            width:100,
            key: 'code'
        }];

        return (
            <div className='v-points-chart'>
                <div className='v-points-form'>
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                        {sampleContent}
                    </Card>
                    <Card title={lang.controlChartSet}>
                        <ControlChartSetBox onListeningForm={this.getChangeControlChartSetBoxValue.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.queryFeaturesList.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-points-right-content'>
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
                        <Table columns={columns} dataSource={dataSource} pagination={false} bordered></Table>
                    </Modal>
                </div>
            </div>
        )
    }

    componentWillUpdate(nextProps, nextState) {
        let isUpdate = nextState.sampleSettings != this.state.sampleSettings ||
            nextState.controlChartModes != this.state.controlChartModes ||
            nextProps.params.pointId != this.props.params.pointId;
        if(!isUpdate){
            return;
        }
        let {sampleSettings,controlChartModes,subGroupCapacity} = nextState;
        const {pointId} = nextProps.params;
        if(pointId && !isNaN(parseInt(pointId))){
            let options = {
                limit: sampleSettings.limit,
                measuredAtFrom: sampleSettings.timeFrom || '',
                measuredAtTo: sampleSettings.timeTo || '',
                controlChartModes: controlChartModes,
                subGroupCapacity: subGroupCapacity,
                dimensionId: pointId
            };
            this.getControlChartsData(options);
        }else{
            let {lang} = nextProps;
            message.error(lang.noPointSelect);
        }
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
    }

    handleClick(){
        this.setState({
            sampleVisible: true,
            SamplesSettingModal: createForm()(SamplesSettingModal)
        });
    }

    getFormData(values){
        let sampleContent = '';
        if(values){
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            sampleContent = '最近'+ values.limit + '个样本' + ',测量时间从'+ timeFrom + '到' + timeTo;
            if(!timeFrom || !timeTo){
                sampleContent = '最近'+ values.limit + '个样本';
            }
        }
        this.setState({
            sampleSettings: values,
            sampleContent: sampleContent
        });
    }

    formatTime(time,symbol){
        if(time) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return '';
    }

    handleCancelModal(){
        this.setState({
            visible: false,
            subGroup: null
        });
    }

    queryFeaturesList(){
        let {sampleSettings,controlChartModes,subGroupCapacity} = this.state;
        const {pointId} = this.props.params;
        if(pointId && !isNaN(parseInt(pointId))){
            let options = {
                limit: sampleSettings.limit,
                measuredAtFrom: sampleSettings.timeFrom || '',
                measuredAtTo: sampleSettings.timeTo || '',
                controlChartModes: controlChartModes,
                subGroupCapacity: subGroupCapacity,
                dimensionId: pointId
            };
            this.getControlChartsData(options);
        }else{
            let {lang} = this.props;
            message.error(lang.noPointSelect);
        }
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
