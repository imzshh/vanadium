/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message} from 'antd';
import TimeConditionSetFormModal from './TimeConditionSetFormModal';
import CpCpkChartFormModal from './CpCpkChartFormModal';
import * as cpPpApi from '../apis/cpPpReportApi';

class CpCpkChartDataRequestSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            timeConditionModalVisible: false,
            cpCpkModalVisible: false,
            timeCondition: {
                statisticPeriodType: 2,
                showType: 1,
                timeFrom: undefined,
                timeTo: undefined,
            },
            cpCpkSetData: {
                reportStatType: '0',
                directionSelected: ['x','y','z'],
                showFormatter: 'number',
                isLabel: true
            }
        }
    }

    render(){
        const {lang} = this.props;
        const {timeConditionModalVisible,cpCpkModalVisible} = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetTimeConditionModalClick.bind(this)}>{lang.timeConditionSet}</Button>
                    <Button onClick={this.handleShowSetCpCpkModalClick.bind(this)}>{lang.cpCpkSet}</Button>
                    <TimeConditionSetFormModal visible={timeConditionModalVisible} onChange={this.getTimeConditionSetDataChange.bind(this)}
                                               onShowModal={this.handleHideSetTimeConditionModalClick.bind(this)}/>
                    <CpCpkChartFormModal visible={cpCpkModalVisible} onChange={this.getCpCpkSetDataChange.bind(this)} onShowModal={this.handleHideSetCpCpkModalClick.bind(this)}/>
                </li>
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps,nextState){
        const {timeCondition,cpCpkSetData} = this.state;
        const isUpdateDom = timeCondition != nextState.timeCondition ||
            cpCpkSetData != nextState.cpCpkSetData;
        if(isUpdateDom){
            this.requestListCpPpReport();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleShowSetCpCpkModalClick() {
        const {lang} = this.props;
        const {modelId} = this.props.params;
        if(!modelId){
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            cpCpkModalVisible: true
        });
    }

    handleHideSetCpCpkModalClick(visible){
        this.setState({
            cpCpkModalVisible: visible
        });
    }

    handleShowSetTimeConditionModalClick(){
        const {lang} = this.props;
        const {modelId} = this.props.params;
        if(!modelId){
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            timeConditionModalVisible: true
        });
    }

    handleHideSetTimeConditionModalClick(visible){
        this.setState({
            timeConditionModalVisible: visible
        });
    }

    getTimeConditionSetDataChange(timeCondition){
        this.setState({
            timeCondition: timeCondition
        });
    }

    getCpCpkSetDataChange(cpCpkSetData){
        this.setState({
            cpCpkSetData: cpCpkSetData
        });
    }

    setRequestArguments(){
        const {modelId,regionId} = this.props.params;
        if(!modelId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        const {cpCpkSetData,timeCondition} = this.state;
        const {showFormatter,reportStatType,directionSelected} = cpCpkSetData;
        const {statisticPeriodType,showType,timeFrom,timeTo} = timeCondition;
        let stackedBarDisplayType = '0';
        if(showFormatter == "percentage"){
            stackedBarDisplayType = '1';
        }
        let options = {
            statisticPeriodType: showType,
            reportDurationType: statisticPeriodType,
            stackedBarDisplayType: stackedBarDisplayType,
            reportStatType: reportStatType,
            dimensionCategories: directionSelected,
            timeFrom : timeFrom,
            timeTo : timeTo
        };
        if(statisticPeriodType != 16){
            options.timeFrom = timeTo;
        }
        if (regionId) {
            options.regionId = regionId;
        } else {
            options.modelId = modelId;
        }
        return options;
    }

    requestListCpPpReport() {
        const options = this.setRequestArguments();
        if(!options){
            return;
        }
        cpPpApi.listcPPpReport(options).then(({request,body}) => {
            if(this.isMountedFlag){
                const {onSubmit} = this.props;
                const {isLabel} = this.state.cpCpkSetData;
                const chartSet = {
                    stackedBarDisplayType: options.stackedBarDisplayType,
                    reportStatType: options.reportStatType,
                    isLabel: isLabel
                };
                if(onSubmit){
                    onSubmit({
                        chartSet: chartSet,
                        reportChartData: body.commonChartDataList
                    });
                }
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: CpCpkChartDataRequestSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});