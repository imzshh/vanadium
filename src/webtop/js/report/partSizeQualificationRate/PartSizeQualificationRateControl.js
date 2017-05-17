/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, {Component, PropTypes} from 'react';
import DateTime from '../../utilities/DateTime';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import PartSizeQualificationRateTable from './PartSizeQualificationRateTable';

class PartSizeQualificationRateControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            qualityStatistics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {component, zIndex,componentState,lang} = this.props;
        const {isLoading,qualityStatistics} = this.state;
        const {top,left,width,height,isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,limit} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const tableParams = {isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected};
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const contentClassName = isLoading || !qualityStatistics ? 'v-hide-div' : '';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId && !regionId){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div className="v-PartSizeQualificationRate-chart">
                    <div ref="partSizeQRChart" className='v-report-chart'/>
                </div>
                <div className="v-PartSizeQualificationRate-table">
                    {
                        qualityStatistics ?
                            <PartSizeQualificationRateTable data={qualityStatistics} params={tableParams}/> : ''
                    }
                </div>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!qualityStatistics && !isLoading} title={lang.partSizeQualificationRateChart} subTitle={subTitle}/>
                <div className={contentClassName}>
                    <div className="v-PartSizeQualificationRate-chart">
                        <div ref="partSizeQRChart" className='v-report-chart'/>
                    </div>
                    <div className="v-PartSizeQualificationRate-table">
                        {
                            qualityStatistics ?
                                <PartSizeQualificationRateTable data={qualityStatistics} params={tableParams}/> : ''
                        }
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.partSizeQRChart);
        this.getQualificationRateChartData();
    }

    componentDidUpdate(nextProps,nextState) {
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const {qualityStatistics,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = qualityStatistics != nextState.qualityStatistics;
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        let myChart = this.myChart;
        if(isUpdateChart){
            this.setQualificationRateChart();
            this.setPageAttributes(qualityStatistics);
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setPageAttributes(qualityStatistics){
        const {onPageChange,lang} = this.props;
        const pageAttributes = [];
        if(qualityStatistics){
            let timeFrom,timeTo,weeks = [],weekValue;
            qualityStatistics.forEach((item,index) => {
                const {beginTime,target} = item || {};
                const {detail} = target || {};
                const {extraAttributes} = detail || {};
                const {week} = extraAttributes || {};
                if(index === 0){
                    timeFrom = beginTime ? DateTime.parse(beginTime).toString() : beginTime;
                }else if(index === qualityStatistics.length - 1){
                    timeTo = beginTime ? DateTime.parse(beginTime).toString() : beginTime;
                    weekValue = week;
                }
                week && weeks.push({
                    value: week,
                    name: week
                });
            });
            timeFrom && pageAttributes.push({
                label: lang.startTime,
                name: 'startTime',
                controlType: 'dateTime',
                sourceFieldValueType: 'string',
                controlProps: {
                    format: 'YYYY-MM-DD HH:mm:ss'
                },
                valueSource: 'specified',
                value: timeFrom
            });
            timeTo && pageAttributes.push({
                label: lang.endTime,
                name: 'endTime',
                controlType: 'dateTime',
                sourceFieldValueType: 'string',
                controlProps: {
                    format: 'YYYY-MM-DD HH:mm:ss'
                },
                valueSource: 'specified',
                value: timeTo
            });
            weeks.length && pageAttributes.push({
                label: 'week',
                name: 'weeks',
                controlType: 'select',
                sourceFieldValueType: 'string',
                valueSource: 'specified',
                value: weekValue
            });
            onPageChange && onPageChange(pageAttributes);
        }
    }

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setQualificationRateChart() {
        const {lang,component} = this.props;
        const {qualityStatistics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const option = chartUtility.setQualificationRateChart(qualityStatistics,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.partSizeQRChart);
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getQualificationRateChartData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        qualityStatistics: body.qualityStatistics,
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag) {
                    this.props.setError(err);
                    this.setState({
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestArgs() {
        const {partId,regionId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props);
        let options = null;
        if ((partId || regionId) && ((timeFrom && timeTo) || limit)) {
            let periodDate = new Date();
            options = {
                modelId: partId,
                regionId: regionId,
                reportGroupType: 'cycle',
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: periodDate,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected
            };
        }else{
            this.setState({
                qualityStatistics: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});