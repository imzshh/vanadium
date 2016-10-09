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
            controlCharts: [],
            visible: false,
            subGroup: null,
            isLoading : false
        };
    }

    render() {

        let {lang} = this.props;
        let {controlCharts,subGroup,visible,sampleSettings,controlChartModes,subGroupCapacity} = this.state;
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
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let pointId = this.props.params["pointId"] ? this.props.params["pointId"] : 0;
        return (
            <div>
                <div className='v-points-form'>
                    <SamplesSettingCard data={sampleSettings} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.controlChartSet}>
                        <ControlChartSetBox onListeningForm={this.getChangeControlChartSetBoxValue.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.queryFeaturesList.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-points-chart-content'>
                    <ControlChart pointId={pointId}  partId={partId} controlChartModes={controlChartModes} subGroupCapacity={subGroupCapacity}
                                  sampleSettings={sampleSettings} lang={lang} data={controlCharts} onDbClick={this.getChartPointMessage.bind(this)} animation={false}/>
                </div>

                <Modal title={<div style={{height: 12}}></div>} footer={[]} visible={visible} onCancel={this.handleCancelModal.bind(this)}>
                    <div className="v-control-chart-modal">
                        <ul>
                            <li>
                                {lang.value}:{value}
                            </li>
                            <li>
                                {lang.subGroupCode}:{subGroupCode}
                            </li>
                            <li>
                                {lang.samplesCount}:{sampleCount}
                            </li>
                        </ul>
                    </div>
                    <Table columns={columns} dataSource={dataSource} pagination={false} bordered size="middle"></Table>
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
        this.isMountedFlag = true;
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

    componentWillUnmount(){
        this.isMountedFlag = false;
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
        if(pointId){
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
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        controlChartApi.getControlChartsData(options).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    controlCharts: body.controlCharts,
                    isLoading : false
                });
            }
        }).catch(err => {
            this.setState({isLoading : false});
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
