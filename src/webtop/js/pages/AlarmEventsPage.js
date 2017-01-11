/**
 * Created by Administrator on 2016/6/12 0012.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import {Button,Form,Card,Spin,Table,message} from 'antd';

import PointsSelect from '../components/PointsSelect';
import SamplesSettingCard from '../components/SamplesSettingCard';

import * as alarmEventsApi from '../apis/alarmEventsApi';

const FormItem = Form.Item;

class AlarmEventsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleVisible: false,
            dimensionId: '',
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            alarmEventsList: {},
            isLoading : false
        };
    }

    render(){

        let {lang} = this.props;
        const {partId,regionId} = this.props.params;
        let {data,alarmEventsList} = this.state;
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
                    finishedAt = finishedAt ? DateTime.parse(finishedAt).toString() : '';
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
        let tableStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300
        };
        let alarmEventTableHtmlStyle = '',spinHtmlStyle = 'v-hide-div';
        if(!alarmEventsList){
            alarmEventTableHtmlStyle = 'v-hide-div';
            spinHtmlStyle = 'v-init-loading';
        }
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: {x:1300,y:tableStyle.height},
                pagination: pagination
            };
        }
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card>
                        {lang.monitoring}：
                        <PointsSelect partId={partId} regionId={regionId} onSelected={this.getDimensionId.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleSubmitClick.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <div className={alarmEventTableHtmlStyle}>
                        <Table {...tableParams} size='middle' onChange={this.handleSelectPage.bind(this)}> </Table>
                    </div>
                    <div className={spinHtmlStyle}>
                        {lang.pleaseWaitLoadingData} <Spin />
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                data: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partId} = this.props.params;
        if(partId){
            this.getModels(this.props,partId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            this.getModels(nextProps,partId);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextState.dimensionId != this.state.dimensionId;
        if(isUpdate){
            this.getAlarmEventsList(1,nextProps,nextState);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getModels(nowProps,partId){
        const {parts} = nowProps;
        let model = parts.getById(partId);
        if(model){
            let dimensions = model.get('dimensions');
            if(!dimensions){
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
    }

    handleSelectPage(e){
        this.getAlarmEventsList(e.current,this.props,this.state);
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getDimensionId(value){
        this.setState({
            dimensionId: value
        });
    }

    handleSubmitClick(){
        this.getAlarmEventsList(1,this.props,this.state);
    }

    getAlarmEventsList(pageNum,nowProps,nowState){
        if (this.state.isLoading) {return false;}
        if(this.isMountedFlag){
            this.setState({isLoading : true});
        }
        let {dimensionId,data} = nowState;
        let modelId = nowProps.params.partId;
        if(!modelId || !dimensionId){
            return;
        }
        if(!dimensionId){
            message.error(this.props.lang.noPointSelect);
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
            if(this.isMountedFlag){
                this.setState({
                    alarmEventsList: body,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: AlarmEventsPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'dimensions',
        'parts'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});