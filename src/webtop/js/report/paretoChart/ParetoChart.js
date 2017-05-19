/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as paretoApi from '../../apis/paretoApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class ParetoChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            paretoItems: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {params,componentState,lang} = this.props;
        const {isLoading,paretoItems} = this.state;
        const {partId,timeFrom,timeTo,limit} = params || {};
        const chartClassName = isLoading || !paretoItems ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        if(componentState == 'export'){
            return <div ref="paretoChart" className='v-report-chart'/>
        }
        return (
            <div className="v-report-chart">
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!paretoItems && !isLoading} title={lang.paretoChart} subTitle={subTitle}/>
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
        const {onLoaded,componentState,params} = this.props;
        const paretoChart = this.paretoChart;
        const {paretoItems,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = paretoItems != nextState.paretoItems;
        if(isUpdateData){
            this.getParetoChartData();
        }
        if(isUpdateChart){
            this.setParetoChart();
        }
        paretoChart && paretoChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setParetoChart(){
        const {lang,params} = this.props;
        const {paretoItems,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,{lang});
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
            isLoading: true,
            isDataLoaded: false
        },() => {
            paretoApi.getParetoReport(options).then(({response, body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        paretoItems: body.paretoItems,
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestAgs(){
        const {partId,timeFrom,timeTo,codes,limit,orderByDesc,displayLine,baseLineSet} = this.props.params || {};
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = baseLineSet || {};
        let options = null;
        if(partId && ((timeFrom && timeTo) || limit)){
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
                paretoItems: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});