/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as paretoApi from '../../apis/paretoApi';
import echarts, {line, bar} from 'echarts';
import LoadingControl from '../LoadingControl';

class ParetoChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            paretoItems: null,
            isLoading: false
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {isLoading} = this.state;
        const {top,left,width,height} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading ? 'v-hide-div' : 'v-report-chart';
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <div ref="paretoChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.paretoChart = echarts.init(this.refs.paretoChart);
        this.getParetoChartData();
    }

    componentDidUpdate(nextProps,nextState){
        const paretoChart = this.paretoChart;
        const {paretoItems} = this.state;
        const isUpdateData = this.props.component != nextProps.component ||
            (this.props.reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(this.props.component,'reportAttribute')) ||
            (this.props.pageAttribute != nextProps.pageAttribute && objectUtility.isExistRelativeAttribute(this.props.component,'pageAttribute'));
        const isUpdateChart = paretoItems != nextState.paretoItems;
        if(isUpdateData){
            this.getParetoChartData();
        }
        if(isUpdateChart){
            this.setParetoChart();
        }
        paretoChart && paretoChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setParetoChart(){
        const {lang,component} = this.props;
        const {paretoItems,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const option = chartUtility.setParetoChart(paretoItems,chartSet);
        const paretoChart = this.paretoChart;
        paretoChart && paretoChart.setOption(option);
    }

    getParetoChartData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true
        },() => {
            paretoApi.getParetoReport(options).then(({response, body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        paretoItems: body.paretoItems,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }

    setRequestAgs(){
        const {partId,timeFrom,timeTo,codes,limit,orderByDesc,displayLine,baseLineSet} = objectUtility.integratedReportComponentData(this.props);
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = baseLineSet || {};
        let options = null;
        if(partId){
            if(!statType){
                return null;
            }
            options = {
                modelId: partId,
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                orderByDesc: orderByDesc,
                displayLine: displayLine,
                statType: statType,
                avgLine: avgLine,
                rangeLine: rangeLine,
                sigmaLine: sigmaLine,
                sixSigmaLine: sixSigmaLine,
                cpLine: cpLine,
                cpkLine: cpkLine,
                specLine: specLine
            };
        }else{
            this.setState({
                paretoItems: null
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});