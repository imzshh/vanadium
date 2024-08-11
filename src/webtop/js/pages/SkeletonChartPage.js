/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Modal, Input, Button, Menu, message } from 'antd';
import * as reportApi from '../apis/reportApi';
const confirm = Modal.confirm;
import SkeletonChartSetModal from '../components/SkeletonChartSetModal';
import SkeletonChartViewAndEditBox from '../components/SkeletonChartViewAndEditBox';

class SkeletonChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reports: null,
            skeletonChartData: null,
            skeletonChartSetModalVisible: false,
            searchValue: '',
            isAddSkeletonChart: false,
            metricSet: null,
        };
        this.isSaveSkeletonChartFinishedFlag = true;
    }

    render() {
        const { lang, params, parts, plants, appState } = this.props;
        const { partId } = params;
        const { reports, searchValue, skeletonChartSetModalVisible, skeletonChartData, isAddSkeletonChart, metricSet } = this.state;
        const part = partId && parts.getById(partId);
        const hasTemplateManagementPermission = part && webtopUtility.hasPermissionOfTemplateManagement(appState, plants, part);
        let skeletonId = '',
            leftNavStyle = 'v-point-chart-only-view';
        if (hasTemplateManagementPermission) {
            leftNavStyle = 'v-pointchart-left-nav';
        }
        if (params.skeletonId) {
            skeletonId = params.skeletonId;
        }
        const loopMenu = (data) =>
            data.map((item) => {
                return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
            });
        let skeletonList = [];
        if (reports && reports.length) {
            skeletonList = reports;
        }
        return (
            <div className="v-page-content">
                <div className={leftNavStyle}>
                    {hasTemplateManagementPermission ? (
                        <div className="v-pointChart-btn">
                            <div className="v-toolbar">
                                <Button onClick={this.handleNewAddSkeletonChartClick.bind(this)}>{lang.newAdd}</Button>
                                <Button onClick={this.handleEditCurrentSkeletonChart.bind(this)}>{lang.edit}</Button>
                                <Button onClick={this.handleDeleteCurrentSkeletonChart.bind(this)}>{lang.delete}</Button>
                                <SkeletonChartSetModal
                                    data={isAddSkeletonChart ? null : skeletonChartData}
                                    visible={skeletonChartSetModalVisible}
                                    params={params}
                                    onSure={this.handleSureSkeletonChartSet.bind(this)}
                                    onShowModal={this.handleShowOrHideSkeletonChartSetModal.bind(this)}
                                />
                            </div>
                        </div>
                    ) : (
                        ''
                    )}
                    <div className="v-pointChart-search-input">
                        <Input
                            id="largeInput"
                            size="large"
                            placeholder={lang.query}
                            value={searchValue}
                            className="v-input-no-left-right-border"
                            onChange={this.handleSearchChanged.bind(this)}
                        />
                    </div>
                    <div className="v-pointChart-point-list">
                        <Menu selectedKeys={[skeletonId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                            {loopMenu(skeletonList)}
                        </Menu>
                    </div>
                </div>
                <SkeletonChartViewAndEditBox
                    data={skeletonChartData}
                    params={params}
                    onChange={this.saveSkeletonChartSetData.bind(this)}
                    onMetricSet={this.handleGetSkeletonChartData.bind(this)}
                />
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
        const { skeletonId } = this.props.params;
        this.getSkeletonChartReportsList();
    }

    componentDidUpdate(nextProps) {
        const { partId } = nextProps.params;
        if (partId != this.props.params.partId) {
            this.getSkeletonChartReportsList();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleGetSkeletonChartData(metricSet) {
        this.setState({
            metricSet: metricSet,
        });
    }

    handleSureSkeletonChartSet(options) {
        if (options.id) {
            this.updateCurrentSkeletonChart(options);
        } else {
            this.createSkeletonChart(options);
        }
    }

    handleNewAddSkeletonChartClick() {
        this.setState({
            isAddSkeletonChart: true,
            skeletonChartSetModalVisible: true,
        });
    }

    handleEditCurrentSkeletonChart() {
        this.setState({
            isAddSkeletonChart: false,
            skeletonChartSetModalVisible: true,
        });
    }

    handleDeleteCurrentSkeletonChart() {
        const { skeletonId } = this.props.params;
        const { lang } = this.props;
        if (!skeletonId) {
            message.error(lang.noSelectedSkeleton);
            return;
        }
        confirm({
            title: lang.sureDeleteCurrentSkeletonChart,
            onOk: () => {
                this.deleteCurrentSkeletonChart();
            },
            onCancel: () => {},
        });
    }

    handleShowOrHideSkeletonChartSetModal() {
        const { lang } = this.props;
        confirm({
            title: lang.sureCancelSkeletonChartSet,
            onOk: () => {
                this.setState({
                    skeletonChartSetModalVisible: false,
                });
            },
            onCancel() {},
        });
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    handleSelectMenuItem(item) {
        this.pushUrl(item.key);
        this.getSkeletonChartData(item.key);
    }

    saveSkeletonChartSetData(data) {
        const { skeletonId } = this.props.params;
        if (skeletonId) {
            this.updateCurrentSkeletonChart(data);
        } else {
            this.createSkeletonChart(data);
        }
    }

    pushUrl(skeletonId) {
        let { partId, regionId } = this.props.params;
        let url = `/parts/${partId}`;
        if (regionId) {
            url = url + `/regions/${regionId}`;
        }
        url = url + `/skeleton`;
        if (skeletonId) {
            url = url + `/${skeletonId}`;
        }
        this.context.router.push(url);
    }

    getSkeletonChartReportsList(skeletonId) {
        const { partId } = this.props.params;
        if (!partId) {
            return;
        }
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'SkeletonChartReport',
        };
        reportApi
            .listReports(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const reports = body.reports;
                    this.setState(
                        {
                            reports: reports,
                        },
                        () => {
                            let currentSkeletonId = skeletonId;
                            if (!skeletonId && reports && reports.length) {
                                currentSkeletonId = reports[0].id;
                            }
                            if (currentSkeletonId) {
                                this.pushUrl(currentSkeletonId);
                                this.getSkeletonChartData(currentSkeletonId);
                            }
                        },
                    );
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    getSkeletonChartData(reportId) {
        if (!reportId) {
            return;
        }
        reportApi
            .getReportById(reportId)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        skeletonChartData: body.report,
                    });
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    createSkeletonChart(data) {
        if (!this.isSaveSkeletonChartFinishedFlag) {
            return;
        }
        const { lang } = this.props;
        if (!data) {
            return;
        }
        const options = {
            report: data,
        };
        this.isSaveSkeletonChartFinishedFlag = false;
        let skeletonId = null;
        reportApi
            .createReport(options)
            .then(({ request, body }) => {
                this.isSaveSkeletonChartFinishedFlag = true;
                skeletonId = body.report && body.report.id;
                if (this.isMountedFlag) {
                    this.setState(
                        {
                            skeletonChartSetModalVisible: false,
                        },
                        () => {
                            message.success(lang.addSuccessfully);
                        },
                    );
                }
            })
            .then(() => {
                this.getSkeletonChartReportsList(skeletonId);
            })
            .catch((err) => {
                this.isSaveSkeletonChartFinishedFlag = true;
                if (this.isMountedFlag) {
                    this.setState(
                        {
                            skeletonChartSetModalVisible: false,
                        },
                        () => {
                            this.props.setError(err);
                        },
                    );
                }
            });
    }

    updateCurrentSkeletonChart(skeletonChartData) {
        if (!this.isSaveSkeletonChartFinishedFlag) {
            return;
        }
        const { lang } = this.props;
        const { skeletonId } = this.props.params;
        if (!skeletonChartData || !skeletonId) {
            return;
        }
        const options = {
            reportId: skeletonId,
            report: skeletonChartData,
        };
        this.isSaveSkeletonChartFinishedFlag = false;
        reportApi
            .updateReport(options)
            .then(({ request, body }) => {
                this.isSaveSkeletonChartFinishedFlag = true;
                if (this.isMountedFlag) {
                    this.setState(
                        {
                            skeletonChartSetModalVisible: false,
                        },
                        () => {
                            message.success(lang.editSuccessfully);
                        },
                    );
                }
            })
            .then(() => {
                this.getSkeletonChartReportsList(skeletonId);
            })
            .catch((err) => {
                this.isSaveSkeletonChartFinishedFlag = true;
                if (this.isMountedFlag) {
                    this.setState(
                        {
                            skeletonChartSetModalVisible: false,
                        },
                        () => {
                            this.props.setError(err);
                        },
                    );
                }
            });
    }

    deleteCurrentSkeletonChart() {
        const { lang } = this.props;
        const { skeletonId } = this.props.params;
        if (!skeletonId) {
            return;
        }
        reportApi
            .deleteReportById(skeletonId)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.deletedSuccessfully);
                    this.setState({
                        skeletonChartData: null,
                    });
                }
            })
            .then(() => {
                this.getSkeletonChartReportsList();
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }
}

SkeletonChartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: SkeletonChartPage,
    stateProps: ['lang', 'appState', 'parts', 'plants'],
    actionProps: ['setError'],
});
