/**
 * Created by Administrator on 2016/6/12 0012.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Row,Card,Col,DatePicker,InputNumber,Input,message,Modal,Table,Checkbox} from 'antd';

import PointsSelect from '../components/PointsSelect';
import SamplesSettingModal from '../components/SamplesSettingModal';

import * as alarmEventsApi from '../apis/alarmEventsApi';

const createForm = Form.create;
const FormItem = Form.Item;

class AlarmEventsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleVisible: false,
            SamplesSettingModal: createForm()(SamplesSettingModal),
            dimensionId: null,
            data: null,
            alarmEventsList:null,
            sampleContent: ''
        }
    }

    render(){

        let {lang} = this.props;
        const {partId,regionId} = this.props.params;
        let {sampleVisible,SamplesSettingModal,sampleContent,alarmEventsList} = this.state;
        let columns = [{
            title:lang.measuringTime,
            dataIndex: 'finishedAt',
            width: 200
        },{
            title: "VIN",
            dataIndex: 'code',
            width: 200
        },{
            title:lang.dimensionCode,
            dataIndex: 'dimensionCode',
            width: 200
        },{
            title:lang.alarmContent,
            dataIndex: 'content',
            width: 300
        },{
            title:lang.alarmType,
            dataIndex: 'alarmConditionType',
            width: 400
        }];
        let dataSource = [];
        let pagination = {
            pageSize: 50,
            total: 0
        };
        if(alarmEventsList){
            let alarmEvents = alarmEventsList.alarmEvents;
            if(alarmEvents){
                alarmEvents.forEach(item => {
                    let finishedAt = item.cycle.finishedAt;
                    finishedAt = (finishedAt.substring(0,19)).replace('T',' ');
                    let obj = {
                        finishedAt: finishedAt,
                        code: item.cycle.code,
                        dimensionCode: item.dimension.code,
                        alarmConditionType: item.alarmConditionType,
                        content: item.content,
                        key: item.cycle.id + '-' + item.dimension.id
                    };
                    dataSource.push(obj);
                });
            }
            pagination = {
                pageSize: alarmEventsList.pageSize,
                total: alarmEventsList.totalCount
            };
        }


        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                        {sampleContent}
                    </Card>
                    <Card>
                        {lang.monitoring}：
                        <PointsSelect partId={partId} regionId={regionId} onSelected={this.getDimensionId.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleSubmitClick.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Table columns={columns} dataSource={dataSource} size='middle' pagination={pagination} onChange={this.handleSelectPage.bind(this)}> </Table>
                </div>
            </div>
        )
    }

    handleSelectPage(e){
        this.getAlarmEventsList(e.current);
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

    getDimensionId(value){
        this.setState({
            dimensionId: value
        });
    }

    handleSubmitClick(){
        this.getAlarmEventsList(1);
    }

    getAlarmEventsList(pageNum){
        let {dimensionId,data} = this.state;
        let modelId = this.props.params.partId;
        if(!modelId){
            return;
        }
        let option = {
            modelId: modelId,
            dimensionId: dimensionId,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            limit: data.limit,
            codes: data.codes,
            pageNum: pageNum
        };
        alarmEventsApi.listAlarmEvents(option).then(({reponse,body}) => {
            this.setState({
                alarmEventsList: body
            });
        }).catch(err => {
            this.props.setError(err);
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
            data: values,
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
}

export default reduxUtility.connectComponent({
    component: AlarmEventsPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});