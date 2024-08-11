import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as pathUtility from '../utilities/pathUtility';
import * as reportApi from '../apis/reportApi';

import { Button, Input, Spin } from 'antd';

import PartSummaryControl from '../components/PartSummaryControl.js';

class ViewSummaryChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTitle: '',
            components: null,
            disabledBtn: true,
            masterComponentId: null,
            currentComponents: null,
            isLoadingFlag: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { components, currentComponents, reportTitle, masterComponentId, disabledBtn, isLoadingFlag } = this.state;
        if (isLoadingFlag) {
            return (
                <div className="v-init-loading">
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            );
        }
        if (!components || !components.length) {
            return null;
        }
        let imgOptions = [],
            summaryOptions = [],
            chartHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if (currentComponents && currentComponents.length) {
            currentComponents.forEach((component) => {
                if (component.componentType == 'PartSummary') {
                    const config = component.componentConfig;
                    const summaryStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #d9d9d9',
                    };
                    const summaryHtml = (
                        <PartSummaryControl
                            style={summaryStyle}
                            config={config}
                            key={component.id}
                            subData={component.subComponents}
                            parentId={component.masterComponentId}
                            onViewSubNode={this.handleViewSubNodeOfCurrentNode.bind(this)}
                        />
                    );
                    summaryOptions.push(summaryHtml);
                } else if (component.componentType == 'PartPicture') {
                    const imgUrl = pathUtility.parseImgUrl(component.componentConfig.imageData);
                    const imgStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                    };
                    const imgHtml = <img key={component.id} src={imgUrl} alt="" style={imgStyle} />;
                    imgOptions.push(imgHtml);
                }
            });
        }
        chartHtml = (
            <div>
                {imgOptions}
                {summaryOptions}
            </div>
        );
        return (
            <div>
                <div className="v-summary-chart-tools">
                    <ul className="v-station-report-name-ul">
                        <li>{lang.name}</li>
                        <li>
                            <Input value={reportTitle} disabled={true} />
                        </li>
                        <li className="v-toolbar">
                            <Button onClick={this.handleBackUpLevel.bind(this)} disabled={disabledBtn}>
                                {lang.backSuperior}
                            </Button>
                        </li>
                    </ul>
                </div>
                <div className="v-summary-chart-content">{chartHtml}</div>
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        var { reportId } = this.props.params;
        this.loadReportById(reportId);
    }

    componentWillReceiveProps(nextProps) {
        let { reportId } = nextProps.params;
        if (this.props.params.reportId != reportId) {
            this.loadReportById(reportId);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initViewSummaryChartData(list, parentComponent) {
        let newComponents = [];
        if (list && list.length) {
            newComponents = [].concat(list);
            newComponents.forEach((component) => {
                const subComponents = component.subComponents;
                if (component.componentType == 'PartSummary') {
                    const config = component.componentConfig;
                    if (config.targetType == 'Node' && parentComponent) {
                        component.masterComponentId = parentComponent.id;
                    }
                }
                if (subComponents) {
                    this.initViewSummaryChartData(subComponents, component);
                }
            });
        }
        return newComponents;
    }

    handleBackUpLevel() {
        const { masterComponentId, components } = this.state;
        const loop = (data, parentComponent) => {
            if (!data || !data.length) {
                return null;
            }
            data.forEach((item) => {
                const subComponents = item.subComponents;
                let isContinue = true,
                    masterId = null,
                    currentComponents = [],
                    disabledBtn = true;
                if (item.id == masterComponentId && item.componentType == 'PartSummary') {
                    const config = item.componentConfig;
                    if (config.targetType == 'Node') {
                        isContinue = false;
                        disabledBtn = false;
                        currentComponents = item.subComponents;
                        if (parentComponent) {
                            masterId = parentComponent.id;
                        } else {
                            masterId = null;
                        }
                    }
                } else if (!masterComponentId) {
                    isContinue = false;
                    currentComponents = components;
                    masterId = null;
                }
                if (isContinue) {
                    loop(subComponents, item);
                } else {
                    this.setState({
                        disabledBtn: disabledBtn,
                        currentComponents: currentComponents,
                        masterComponentId: masterId,
                    });
                }
            });
        };
        loop(components);
    }

    handleViewSubNodeOfCurrentNode(subData, parentId) {
        this.setState({
            masterComponentId: parentId,
            disabledBtn: false,
            currentComponents: subData,
        });
    }

    loadReportById(reportId) {
        if (reportId) {
            this.setState(
                {
                    isLoadingFlag: true,
                },
                () => {
                    reportApi
                        .getReportById(reportId)
                        .then(({ response, body }) => {
                            if (!this.isMountedFlag) {
                                return;
                            }
                            const report = body.report;
                            if (!report) {
                                return;
                            }
                            const reportDetail = report.detail;
                            this.setState({
                                reportTitle: report.name,
                                disabledBtn: true,
                                components: this.initViewSummaryChartData(reportDetail.components),
                                currentComponents: reportDetail.components,
                                isLoadingFlag: false,
                            });
                        })
                        .catch((err) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    isLoadingFlag: false,
                                });
                                this.props.setError(err);
                            }
                        });
                },
            );
        }
    }
}

ViewSummaryChartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ViewSummaryChartPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
