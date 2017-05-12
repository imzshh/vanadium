/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';
import LoadingControl from '../LoadingControl';
import PartSizeQualificationRateTable from './PartSizeQualificationRateTable';

class PartSizeQualificationRateControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            qualityStatistics: null,
            isLoading: false
        };
    }

    render() {
        const {component, zIndex,componentState} = this.props;
        const {isLoading,qualityStatistics} = this.state;
        const {top,left,width,height,isTrendSelected,isSpecSelected,isRejectSelected,
            isUndeterminedSelected} = objectUtility.integratedReportComponentData(component);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const tableParams = {isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected};
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const contentClassName = isLoading ? 'v-hide-div' : '';
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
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
        let myChart = this.myChart;
        const {qualityStatistics} = this.state;
        const isUpdateData = this.props.component != nextProps.component;
        const isUpdateChart = qualityStatistics != nextState.qualityStatistics;
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        if(isUpdateChart){
            this.setQualificationRateChart();
        }
        myChart && myChart.resize();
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
        const componentValues = objectUtility.integratedReportComponentData(component);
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
            isLoading: true
        },() => {
            qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        qualityStatistics: body.qualityStatistics,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag) {
                    this.props.setError(err);
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }

    setRequestArgs() {
        const {partId,regionId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props.component);
        let options = null;
        if (partId || regionId) {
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