import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as pathUtility from '../utilities/pathUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import { Popover, Spin } from 'antd';
import uuid from 'node-uuid';
import * as partSummaryApi from '../apis/partSummaryApi.js';

class PartSummaryControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            summaryStatistics: null,
        };
    }

    render() {
        let { style, config, lang, subData } = this.props;
        const { summaryStatistics } = this.state;
        if (!config) {
            config = {};
        }
        const imgStyle = {
            position: 'absolute',
            top: '25px',
            left: 0,
            width: style.width - 2,
            height: style.height - 55,
        };
        const titleStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '25px',
            lineHeight: '25px',
            textAlign: 'center',
        };
        let imgHtml = '';
        const newStyle = Object.assign({}, style);
        const divStyle = {
            display: 'block',
            height: '30px',
            width: style.width - 2,
        };
        const labelStyle = {
            display: 'block',
            padding: '5px',
            height: '20px',
            lineHeight: '20px',
            width: style.width - 2,
            textAlign: 'center',
        };
        let statisticsHtml = (
            <div style={divStyle}>
                <Spin />
            </div>
        );
        if (summaryStatistics) {
            statisticsHtml = [];
        }
        const trimSummaryStatistics = (data, titleObj) => {
            let value = 0,
                inSpec = 0,
                betweenRejectAndSpec = 0,
                overReject = 0;
            if (data && data.length) {
                data.forEach((item) => {
                    if (item.name == 'Spec') {
                        if (item.value) {
                            inSpec = item.value;
                            value += item.value;
                        }
                    } else if (item.name == 'Warn') {
                        if (item.value) {
                            betweenRejectAndSpec = item.value;
                            value += item.value;
                        }
                    } else if (item.name == 'Reject') {
                        if (item.value) {
                            overReject = item.value;
                            value += item.value;
                        }
                    }
                });
            }
            if (!value) {
                return null;
            }
            let content = (
                <div>
                    <p>
                        {titleObj.firstTitle}：{value ? objectUtility.toFixed((inSpec * 100) / value, 2) + '%' : ''}
                    </p>
                    <p>
                        {titleObj.secondTitle}：{value ? objectUtility.toFixed((betweenRejectAndSpec * 100) / value, 2) + '%' : ''}
                    </p>
                    <p>
                        {titleObj.thirdTitle}：{value ? objectUtility.toFixed((overReject * 100) / value, 2) + '%' : ''}
                    </p>
                </div>
            );
            const firstLi = {
                display: 'inline-block',
                width: value ? objectUtility.toFixed((inSpec * 100) / value, 2) + '%' : '',
                height: '10px',
                backgroundColor: webtop.getGreenColor(),
            };
            const secondLi = {
                display: 'inline-block',
                width: value ? objectUtility.toFixed((betweenRejectAndSpec * 100) / value, 2) + '%' : '',
                height: '10px',
                backgroundColor: webtop.getYellowColor(),
            };
            const thirdLi = {
                display: 'inline-block',
                width: value ? objectUtility.toFixed((overReject * 100) / value, 2) + '%' : '',
                height: '10px',
                backgroundColor: webtop.getRedColor(),
            };
            return (
                <div style={divStyle} key={uuid.v1()}>
                    <label style={labelStyle}>{titleObj.title}</label>
                    <Popover content={content} title={titleObj.title} trigger="hover">
                        <ul style={{ width: '100%', height: '10px' }}>
                            <li style={firstLi}></li>
                            <li style={secondLi}></li>
                            <li style={thirdLi}></li>
                        </ul>
                    </Popover>
                </div>
            );
        };
        if (summaryStatistics && summaryStatistics.length) {
            summaryStatistics.forEach((statistic) => {
                if (statistic.statisticType == 'PercentageInTolerance') {
                    const statistics = statistic.statistics;
                    const titleObj = {
                        title: lang.percentageOfPass,
                        firstTitle: lang.specWithin,
                        secondTitle: lang.betweenRejectAndSpec,
                        thirdTitle: lang.surpassReject,
                    };
                    const statisticHtml = trimSummaryStatistics(statistics, titleObj);
                    statisticsHtml.push(statisticHtml);
                } else if (statistic.statisticType == 'CP') {
                    const statistics = statistic.statistics;
                    const titleObj = {
                        title: 'CP',
                        firstTitle: 'CP > 1.33',
                        secondTitle: '1 < CP < 1.33',
                        thirdTitle: 'CP < 1',
                    };
                    const statisticHtml = trimSummaryStatistics(statistics, titleObj);
                    if (statisticHtml) {
                        newStyle.height = newStyle.height + 30;
                        statisticsHtml.push(statisticHtml);
                    }
                } else if (statistic.statisticType == 'CPK') {
                    const statistics = statistic.statistics;
                    const titleObj = {
                        title: 'CPK',
                        firstTitle: 'CPK > 1.33',
                        secondTitle: '1 < CPK < 1.33',
                        thirdTitle: 'CPK < 1',
                    };
                    const statisticHtml = trimSummaryStatistics(statistics, titleObj);
                    if (statisticHtml) {
                        newStyle.height = newStyle.height + 30;
                        statisticsHtml.push(statisticHtml);
                    }
                } else if (statistic.statisticType == 'AmountOfAlarmMetric') {
                    let statistics = statistic.statistics,
                        value = '';
                    if (statistics && statistics.length) {
                        statistics.forEach((item) => {
                            if (item.name == 'AmountOfAlarmMetric') {
                                value = item.value;
                            }
                        });
                    }
                    if (value) {
                        newStyle.height = newStyle.height + 30;
                        let amountHtml = (
                            <div style={divStyle} key="4">
                                <label style={labelStyle}>
                                    {lang.alarmCount}：{value}
                                </label>
                            </div>
                        );
                        statisticsHtml.push(amountHtml);
                    }
                }
            });
        }
        const bottomStyle = {
            position: 'absolute',
            top: style.height - 30,
            left: 0,
            right: 0,
            height: newStyle.height - style.height - 25,
            textAlign: 'center',
        };
        if (config.imageData) {
            const imageUrl = pathUtility.parseImgUrl(config.imageData);
            imgHtml = <img src={imageUrl} alt="" width={`${style.width - 2}px`} height={`${style.height - 55}px`} style={imgStyle} />;
        }
        let titleSpanStyle = {
                display: 'inline-block',
            },
            pointerStyle = {};
        if (subData && subData.length) {
            titleSpanStyle = {
                display: 'inline-block',
                color: '#2db7f5',
                textDecoration: 'underline',
            };
            pointerStyle = {
                cursor: 'pointer',
            };
        }
        return (
            <div style={newStyle}>
                <div onClick={this.handleViewSubNode.bind(this)} style={pointerStyle}>
                    <div style={titleStyle}>
                        <span style={titleSpanStyle}>{config.title}</span>
                    </div>
                    {imgHtml}
                </div>
                <div style={bottomStyle}>{statisticsHtml}</div>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { style, config, subData } = this.props;
        const { summaryStatistics } = this.state;
        return style != nextProps.style || config != nextProps.config || subData != nextProps.subData || summaryStatistics != nextState.summaryStatistics;
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { config, subData } = this.props;
        if (config) {
            const newConfig = {
                targetId: config.targetId,
                targetType: config.targetType,
                querySamplesOption: config.querySamplesOption,
                statisticTypes: config.statisticTypes,
            };
            newConfig.subNodeSummaryOptions = this.trimPartSummaryArgs(subData);
            this.loadPartSummaryData(newConfig);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleViewSubNode() {
        const { onViewSubNode, subData, parentId, config } = this.props;
        if (onViewSubNode && config.targetType == 'Node') {
            if (subData && subData.length) {
                onViewSubNode(subData, parentId);
            }
        }
    }

    trimPartSummaryArgs(subNodes) {
        let config = [];
        if (subNodes && subNodes.length) {
            subNodes.forEach((node) => {
                if (node.componentType == 'PartSummary') {
                    const configObj = node.componentConfig;
                    const newConfig = {
                        targetId: configObj.targetId,
                        targetType: configObj.targetType,
                        querySamplesOption: configObj.querySamplesOption,
                        statisticTypes: configObj.statisticTypes,
                    };
                    const subComponents = node.subComponents;
                    newConfig.subNodeSummaryOptions = this.trimPartSummaryArgs(subComponents) || [];
                    config.push(newConfig);
                }
            });
        }
        return config;
    }

    loadPartSummaryData(options) {
        partSummaryApi.viewStatisticData(options).then(({ response, body }) => {
            if (this.isMountedFlag) {
                this.setState({
                    summaryStatistics: body,
                });
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: PartSummaryControl,
    stateProps: ['lang'],
    actionProps: [],
});
