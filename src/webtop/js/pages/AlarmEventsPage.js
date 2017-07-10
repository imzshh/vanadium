/**
 * Created by Administrator on 2016/6/12 0012.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Spin,message} from 'antd';

import AlarmEventTable from '../components/AlarmEventTable';
import SamplesSettingCard from '../components/SamplesSettingCard';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from 'LoadingControl';

import * as alarmEventsApi from '../apis/alarmEventsApi';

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
        let {data,pagedAlarmEvents,selectedDimensionIdKeys,isLoading} = this.state;
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
        let model = parts && parts.getById(partId);
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}/>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId}
                                              model={model} current={selectedDimensionIdKeys} partId={partId}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleSubmitClick.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                   {
                       isLoading ? <LoadingControl isLoading={isLoading}/> :
                           <AlarmEventTable tableData={pagedAlarmEvents} onSelect={this.handleSelectPage.bind(this)}/>
                    }
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('alarmEventsSampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                data: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getAlarmEventsRequest(1);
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
                this.getAlarmEventsRequest(1);
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectPage(e){
        this.getAlarmEventsRequest(e.current);
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('alarmEventsSampleSetting',JSON.stringify(values));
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
        this.getAlarmEventsRequest(1);
    }

    getAlarmEventsRequest(pageNum){
        let {dimensionIds,data,isLoading} = this.state;
        if(isLoading){
            return;
        }
        const {lang} = this.props;
        let modelId = this.props.params.partId;
        if(!modelId){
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
            pageNum: pageNum,
            pageSize: 10,
        };
        this.setState({
            isLoading : true
        },() => {
            alarmEventsApi.listAlarmEvents(option).then(({reponse,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        pagedAlarmEvents: body.alarmEvents,
                        isLoading : false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({
                        isLoading : false
                    });
                    this.props.setError(err);
                }
            });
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
        'setError'
    ]
});