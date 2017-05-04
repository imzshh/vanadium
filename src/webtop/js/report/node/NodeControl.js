/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import {Popover,Spin} from 'antd';
import * as partSummaryApi from '../../apis/partSummaryApi';

function integratedNodeData(component) {
    const {config} = component;
    const {style,nodeSet,imageData} = config || {};
    const initStyle = {
        width: 200,
        height: 200
    };
    const initNodeSet = {
        querySamplesOption: {
            querySamplePeriod: ''
        },
        statisticTypes: [],
        targetId: '',
        targetType: '',
        title: ''
    };
    const tendencyChartConfig = {
        style: style ? Object.assign({},initStyle,style) : initStyle,
        imageData: imageData || '',
        nodeSet: nodeSet ? Object.assign({},initNodeSet,nodeSet) : initNodeSet
    };
    return Object.assign({},component,{config: tendencyChartConfig});
}

class NodeControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            summaryStatistics: null
        };
    }

    render(){
        const {component,zIndex,lang,componentState} = this.props;
        const {summaryStatistics} = this.state;
        const {config} = integratedNodeData(component);
        const {style,imageData = '',nodeSet} = config || {};
        const {title} = nodeSet || {};
        let defaultStyle = {width:200,height:200};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        let statisticsHtml = <div className="v-report-node-statistics"><Spin/></div>;
        if(summaryStatistics){
            statisticsHtml = [];
        }
        if(summaryStatistics && summaryStatistics.length){
            summaryStatistics.forEach(statistic => {
                if(statistic.statisticType == 'PercentageInTolerance'){
                    const statistics = statistic.statistics;
                    const titleObj = {
                        title: lang.percentageOfPass,
                        firstTitle: lang.specWithin,
                        secondTitle: lang.betweenRejectAndSpec,
                        thirdTitle: lang.surpassReject
                    };
                    const statisticHtml = this.trimSummaryStatistics(statistics,titleObj);
                    statisticsHtml.push(statisticHtml);
                }else if(statistic.statisticType == 'CP'){
                    const statistics = statistic.statistics;
                    const titleObj = {
                        title: "CP",
                        firstTitle: 'CP > 1.33',
                        secondTitle: '1 < CP < 1.33',
                        thirdTitle: 'CP < 1'
                    };
                    const statisticHtml = this.trimSummaryStatistics(statistics,titleObj);
                    if(statisticHtml){
                        defaultStyle.height = defaultStyle.height + 30;
                        statisticsHtml.push(statisticHtml);
                    }
                }else if(statistic.statisticType == 'CPK'){
                    const statistics = statistic.statistics;
                    const titleObj = {
                        title: "CPK",
                        firstTitle: 'CPK > 1.33',
                        secondTitle: '1 < CPK < 1.33',
                        thirdTitle: 'CPK < 1'
                    };
                    const statisticHtml = this.trimSummaryStatistics(statistics,titleObj);
                    if(statisticHtml){
                        defaultStyle.height = defaultStyle.height + 30;
                        statisticsHtml.push(statisticHtml);
                    }
                }else if(statistic.statisticType == 'AmountOfAlarmMetric'){
                    let statistics = statistic.statistics,value = '';
                    if(statistics && statistics.length){
                        statistics.forEach(item => {
                            if(item.name == 'AmountOfAlarmMetric'){
                                value = item.value
                            }
                        });
                    }
                    if(value){
                        defaultStyle.height = defaultStyle.height + 30;
                        let amountHtml = <div className="v-report-node-statistics" key='4'>
                            <label className="v-report-node-label">{lang.alarmCount}：{value}</label>
                        </div>;
                        statisticsHtml.push(amountHtml);
                    }
                }
            });
        }
        const nodeClassName = componentState == 'view' ? 'v-report-node' : 'v-report-node v-cursor-move';
        return (
            <div style={defaultStyle} className={nodeClassName}
                 onMouseDown={this.handleSelectCurrentNodeComponent.bind(this)}>
                <div className="v-report-node-title">{title}</div>
                {
                    imageData ? <img src={'data:image/jpg;base64,' + imageData} alt="No image selected" width={defaultStyle.width}
                                     height={defaultStyle.height - 30} className="v-report-node-img"/> :
                        <div className="v-report-node-img">
                            <div className="v-report-node-content">
                                <span className="v-report-node-center">
                                    No image selected
                                </span>
                            </div>
                        </div>
                }
                <div>

                </div>
            </div>
        )
    }

    componentDidMount(){
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedNodeData(component);
            onInitSet && onInitSet(data,index);
        }
    }

    componentDidUpdate(nextProps,nextState){

    }

    trimSummaryStatistics(data,titleObj){
        let value = 0,inSpec = 0,betweenRejectAndSpec = 0,overReject = 0;
        if(data && data.length){
            data.forEach(item => {
                if(item.name == 'Spec'){
                    if(item.value){
                        inSpec = item.value;
                        value += item.value;
                    }
                }else if(item.name == 'Warn'){
                    if(item.value){
                        betweenRejectAndSpec = item.value;
                        value += item.value;
                    }
                }else if(item.name == 'Reject'){
                    if(item.value){
                        overReject = item.value;
                        value += item.value;
                    }
                }
            });
        }
        if(!value){
            return null;
        }
        let content = <div>
            <p>{titleObj.firstTitle}：{value ? ((inSpec/value)*100).toFixed(2) + '%' : ''}</p>
            <p>{titleObj.secondTitle}：{value ? ((betweenRejectAndSpec/value)*100).toFixed(2) + '%' : ''}</p>
            <p>{titleObj.thirdTitle}：{value ? ((overReject/value)*100).toFixed(2) + '%' : ''}</p>
        </div>;
        const firstLi = {
            display: 'inline-block',
            width: value ? ((inSpec/value)*100).toFixed(2) + '%' : '',
            height: '10px',
            backgroundColor: webtopUtility.getGreenColor()
        };
        const secondLi = {
            display: 'inline-block',
            width: value ? ((betweenRejectAndSpec/value)*100).toFixed(2) + '%' : '',
            height: '10px',
            backgroundColor: webtopUtility.getYellowColor()
        };
        const thirdLi = {
            display: 'inline-block',
            width: value ? ((overReject/value)*100).toFixed(2) + '%' : '',
            height: '10px',
            backgroundColor: webtopUtility.getRedColor()
        };
        return  <div className="v-report-node-statistics">
            <label className="v-report-node-label">{titleObj.title}</label>
            <Popover content={content} title={titleObj.title} trigger="hover">
                <ul style={{width:'100%',height: '10px'}}>
                    <li style={firstLi} />
                    <li style={secondLi} />
                    <li style={thirdLi} />
                </ul>
            </Popover>
        </div>
    }

    handleSelectCurrentNodeComponent(){
        const {onSet,component,index} = this.props;
        const data = integratedNodeData(component);
        onSet && onSet(data,index);
    }
}

export default reduxUtility.connectComponent({
    component: NodeControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});