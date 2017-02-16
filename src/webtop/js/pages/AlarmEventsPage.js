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
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';

import * as alarmEventsApi from '../apis/alarmEventsApi';

const FormItem = Form.Item;

class AlarmEventsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleVisible: false,
            dimensionIds: [],
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            pagedAlarmEvents: {},
            selectedDimensionIdKeys: [],
            isLoading : false
        };
    }

    render(){

        let {lang,parts} = this.props;
        const {partId,regionId} = this.props.params;
        let {data,pagedAlarmEvents,selectedDimensionIdKeys} = this.state;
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
        if(pagedAlarmEvents){
            let alarmEvents = pagedAlarmEvents.list;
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
                pageSize: pagedAlarmEvents.pageSize,
                total: pagedAlarmEvents.totalCount
            };
        }
        let tableStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300
        };
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
        let alarmEventTableHtmlStyle = '',spinHtmlStyle = 'v-hide-div';
        if(!pagedAlarmEvents){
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
        let model = parts && parts.getById(partId);
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId} model={model} current={selectedDimensionIdKeys}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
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
        this.getAlarmEventsList(1);
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            this.getModels(nextProps,partId);
        }
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                pagedAlarmEvents: {},
                selectedDimensionIdKeys: [],
                dimensionIds: []
            },() => {
                this.getAlarmEventsList(1);
            });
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
        this.getAlarmEventsList(e.current);
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getDimensionIds(values){
        let keys = [];
        if(values && values.length){
            values.forEach(value => {
                const dimensionList = value.split('_');
                if(dimensionList[0] == 'dimension'){
                    keys.push(dimensionList[1]);
                }
            });
        }
        this.setState({
            selectedDimensionIdKeys: values,
            dimensionIds: keys
        });
    }

    handleSubmitClick(){
        this.getAlarmEventsList(1);
    }

    getAlarmEventsList(pageNum){
        if (this.state.isLoading) {return false;}
        if(this.isMountedFlag){
            this.setState({
                isLoading : true
            },() => {
                this.getAlarmEventsRequest(pageNum);
            });
        }
    }

    getAlarmEventsRequest(pageNum){
        let {dimensionIds,data} = this.state;
        const {lang} = this.props;
        let modelId = this.props.params.partId;
        if(!modelId){
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            message.error(lang.noSelectedPart);
            return;
        }
        let option = {
            modelId: modelId,
            dimensionIds: dimensionIds,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            limit: data.limit,
            codes: data.codes,
            pageNum: pageNum
        };
        alarmEventsApi.listAlarmEvents(option).then(({reponse,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    pagedAlarmEvents: body.alarmEvents,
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