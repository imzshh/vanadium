/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Table,Row,Col,Input,Button,Card,message} from 'antd';

import ControlChart from '../components/ControlChart';
import FeatureTree from  '../components/FeatureTree';
import ControlChartSetBox from '../components/ControlChartSetBox';
import SamplesSettingCard from '../components/SamplesSettingCard';

import * as controlChartApi from '../apis/controlChartApi';

class ControlChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleSettings: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            controlChartModes: 'Average-Range',
            subGroupCapacity: 5,
            controlCharts: null,
            visible: false,
            subGroup: null
        };
    }

    render() {

        let {lang} = this.props;
        let {controlCharts,subGroup,visible,sampleSettings,} = this.state;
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
                    <SamplesSettingCard data={sampleSettings} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.controlChartSet}>
                        <ControlChartSetBox onListeningForm={this.getChangeControlChartSetBoxValue.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.queryFeaturesList.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-points-right-content'>
                    <div className='v-points-right-content-top-tools'>
                        <div className='v-export-btn'>
                            <Button>{lang.export}</Button>
                        </div>
                    </div>
                    <ControlChart lang={lang} data={controlCharts} onDbClick={this.getChartPointMessage.bind(this)} animation={false}/>
                </div>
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
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleSettings: data
            });
        }
    }

    componentDidMount(){
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            this.getControlChartsData(options);
        }
    }

    componentWillUpdate(nextProps, nextState) {
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextState.controlChartModes != this.state.controlChartModes ||
            nextProps.params.pointId != this.props.params.pointId;
        if(isUpdate){
            let options = this.setRequestAgrs(nextProps, nextState);
            if(options){
                this.getControlChartsData(options);
            }
        }
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleSettings: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleCancelModal(){
        this.setState({
            visible: false,
            subGroup: null
        });
    }

    queryFeaturesList(){
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            this.getControlChartsData(options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    setRequestAgrs(nowProps,nowState){
        let {sampleSettings,controlChartModes,subGroupCapacity} = nowState;
        const {pointId} = nowProps.params;
        if(pointId && !isNaN(parseInt(pointId))){
            let options = {
                limit: sampleSettings.limit,
                measuredAtFrom: sampleSettings.timeFrom,
                measuredAtTo: sampleSettings.timeTo,
                codes: sampleSettings.codes,
                controlChartModes: controlChartModes,
                subGroupCapacity: subGroupCapacity,
                dimensionId: pointId
            };
            return options;
        }
        return null;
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
