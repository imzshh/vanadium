/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class QualificationRateChartControl extends Component {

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
        const {top,left,width,height,timeFrom,timeTo,limit,partId} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !qualityStatistics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div ref="qualificationRateChart" className='v-report-chart'/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!qualityStatistics && !isLoading} title={lang.qualificationRateChart} subTitle={subTitle}/>
                <div ref="qualificationRateChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.qualificationRateChart);
        this.getQualificationRateChartData();
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const {qualityStatistics,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = qualityStatistics != nextState.qualityStatistics;
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        if(isUpdateChart){
            this.setQualificationRateChart();
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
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
        let myChart = this.myChart = echarts.init(this.refs.qualificationRateChart);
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
        const {partId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props);
        let options = null;
        if (partId && ((timeFrom && timeTo) || limit)) {
            let periodDate = new Date();
            options = {
                modelId: partId,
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
    component: QualificationRateChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});