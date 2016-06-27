/**
 * Created by Administrator on 2016/6/12 0012.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Row,Card,Col,DatePicker,InputNumber,Input,message,Modal,Table,Checkbox} from 'antd';

import PointsSelect from '../components/PointsSelect';
import SamplesSettingModal from '../components/SamplesSettingModal';

import * as alarmEventsApi from '../apis/alarmEventsApi';

const FormItem = Form.Item;

class AlarmEventsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleVisible: false,
            dimensionId: null,
            data: null,
            alarmEventsList:null
        }
    }

    render(){

        let {lang} = this.props;
        const {partId,regionId} = this.props.params;
        let {sampleVisible,alarmEventsList} = this.state;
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
            sampleVisible: true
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
        this.setState({
            data: values
        });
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