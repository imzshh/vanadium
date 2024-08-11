import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as reportApi from '../apis/reportApi';

import { Button, Input, Menu, Modal, message } from 'antd';
const confirm = Modal.confirm;

class SummaryChartsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: '',
        };
    }

    render() {
        const { lang, params, summaryReports, appState } = this.props;
        const { searchValue } = this.state;
        const { reportId } = params;
        let leftNavStyle = 'v-hide-div',
            leftNavNoData = 'v-no-data-prompt',
            showList = [];
        if (summaryReports && summaryReports.length) {
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
        }
        const loopMenu = (data) =>
            data.map((item) => {
                return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
            });
        if (summaryReports && summaryReports.length) {
            let list = [].concat(summaryReports);
            list.forEach((item) => {
                if (searchValue) {
                    let name = item.name.toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if (name.indexOf(valueUp) != -1 || reportId == item.id) {
                        showList.push(item);
                    }
                } else {
                    showList.push(item);
                }
            });
        }
        return (
            <div className="v-summary-charts-page">
                <div className="v-fixture-chart-left-nav" style={{ top: '50px' }}>
                    <div className="v-station-chart-add-btn">
                        <div className="v-toolbar">
                            <Button onClick={this.handleNewAddSummaryChartClick.bind(this)}>{lang.newAdd}</Button>
                            <Button onClick={this.handleEditSummaryChartClick.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handleDeleteCurrentReport.bind(this)}>{lang.delete}</Button>
                        </div>
                    </div>
                    <div className="v-station-chart-search-input">
                        <Input
                            id="largeInput"
                            size="large"
                            placeholder={lang.query}
                            value={searchValue}
                            className="v-input-no-left-right-border"
                            onChange={this.handleSearchChanged.bind(this)}
                        />
                    </div>
                    <div className="v-station-chart-report-list">
                        <div className={leftNavNoData}>{lang.noData}</div>
                        <div className={leftNavStyle}>
                            <Menu selectedKeys={[reportId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                                {loopMenu(showList)}
                            </Menu>
                        </div>
                    </div>
                </div>
                <div className="v-summary-chart">{this.props.children}</div>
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
        this.getReportsList();
    }

    componentWillReceiveProps(nextProps) {
        const { summaryReports, routes } = nextProps;
        const { reportId } = nextProps.params;
        const oldReports = this.props.summaryReports;
        if (summaryReports != oldReports) {
            if (summaryReports && oldReports && summaryReports.length < oldReports.length) {
                const url = `/summary`;
                this.context.router.push(url);
            } else {
                if (summaryReports && summaryReports.length) {
                    this.routePush(summaryReports[0].id, nextProps);
                }
            }
        } else {
            if (summaryReports && summaryReports.length) {
                if (!reportId) {
                    if (routes.length == 3 && routes[2].path == 'new') {
                        return;
                    }
                    this.routePush(summaryReports[0].id, nextProps);
                }
            }
        }
    }

    getReportsList() {
        const options = {
            targetType: 'Shop',
            category: 'PartSummaryReport',
        };
        this.props.listSummaryReportsRequest(options);
    }

    handleDeleteCurrentReport() {
        const { reportId } = this.props.params;
        const { lang } = this.props;
        if (!reportId) {
            message.error(lang.noSelectedSummary);
            return;
        }
        confirm({
            title: lang.sureDeleteCurrentSummaryChart,
            onOk: () => {
                reportApi
                    .deleteReportById(reportId)
                    .then(({ request, body }) => {
                        this.getReportsList();
                    })
                    .catch((err) => {
                        this.props.setError(err);
                    });
            },
            onCancel: () => {},
        });
    }

    routePush(id, nowProps) {
        const { routes } = nowProps;
        const { reportId } = nowProps.params;
        if (!reportId) {
            let url = `/summary`;
            if (routes.length == 2) {
                url = url + `/${id}`;
            } else if (routes.length == 3) {
                let threeRoute = routes[2].path;
                if (threeRoute == 'new') {
                    url = url + '/new';
                } else {
                    url = url + `/${id}`;
                }
            }
            this.context.router.push(url);
        }
    }

    handleSelectMenuItem(e) {
        let { reportId } = this.props.params;
        if (reportId != e.key) {
            let url = `/summary/${e.key}`;
            this.context.router.push(url);
        }
    }

    handleNewAddSummaryChartClick() {
        let url = `/summary/new`;
        this.context.router.push(url);
    }

    handleEditSummaryChartClick() {
        let { reportId } = this.props.params;
        if (reportId && reportId != 'new') {
            let url = `/summary/${reportId}/edit`;
            this.context.router.push(url);
        }
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }
}

SummaryChartsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: SummaryChartsPage,
    stateProps: ['lang', 'appState', 'summaryReports'],
    actionProps: ['setError', 'listSummaryReportsRequest'],
});
