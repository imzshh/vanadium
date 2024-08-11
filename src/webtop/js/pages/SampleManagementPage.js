/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import SamplesSettingCard from '../components/SamplesSettingCard';
import SamplesTable from '../components/SamplesTable';
import { Button, message, Modal } from 'antd';
const confirm = Modal.confirm;

import { listPagedCycles, deleteCycle } from '../apis/cyclesApi';

class SampleManagementPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtopUtility.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtopUtility.jsonParse(sampleCache)) || {};
        this.state = {
            sampleFormData: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            sampleId: '',
            pageNum: 1,
            pageSize: 50,
            totalCount: 0,
            sampleList: null,
            isLoading: false,
        };
    }

    render() {
        let { lang, params, parts, appState, plants } = this.props;

        const { partId } = this.props.params;
        const part = partId && parts.getById(partId);
        const canViewCycle = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'view');
        if (!canViewCycle) {
            return <div>No permission</div>;
        }

        let { sampleList, pageSize, totalCount, sampleFormData, pageNum, isLoading } = this.state;
        const pagination = {
            current: pageNum,
            pageSize: pageSize,
            total: totalCount,
        };
        const tableHeight = 'calc(100vh - 230px)';

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} onClick={this.handleQuerySamples.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                <div className="v-part-chart-container">
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} />
                    ) : (
                        <SamplesTable
                            sampleList={sampleList}
                            params={params}
                            pagination={pagination}
                            height={tableHeight}
                            onSelectRowKey={this.handleSelectSample.bind(this)}
                            onEdit={this.handleEditSample.bind(this)}
                            onPageChange={this.handleChangePage.bind(this)}
                            onDelete={this.handleDeleteSample.bind(this)}
                        />
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getQueryData(1);
    }

    componentDidUpdate(nextProps) {
        const { partId, regionId } = this.props.params;
        const isUpdate = nextProps.params.partId != partId || nextProps.params.regionId != regionId;
        if (isUpdate) {
            this.getQueryData(1);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectSample(selectRow) {
        let sampleId = selectRow.id;
        this.setState({
            sampleId: sampleId,
        });
        let sampleDetailUrl = this.setSampleInPartUrl();
        const search = apiUtility.getSearch();
        sampleDetailUrl = sampleDetailUrl + `samples/sampleDetail/${sampleId}${search}`;
        this.context.router.push(sampleDetailUrl);
    }

    setSampleInPartUrl() {
        const { partId, regionId } = this.props.params;
        let part_id = '',
            region_id = '';
        if (partId) {
            part_id = partId;
        }
        if (regionId) {
            region_id = regionId;
        }
        let sampleUrl = `/parts/`;
        if (part_id) {
            sampleUrl = `/parts/${part_id}/`;
        }
        if (region_id) {
            sampleUrl = `/parts/${part_id}/regions/${region_id}/`;
        }
        return sampleUrl;
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleFormData: values,
        });
        webtopUtility.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    getQueryData(pageNum) {
        const { partId } = this.props.params;
        const { sampleFormData } = this.state;
        if (!partId) {
            const { lang } = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        let options = {
            modelId: partId,
            timeFrom: sampleFormData.timeFrom,
            timeTo: sampleFormData.timeTo,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            pageSize: 50,
            pageNum: pageNum,
        };
        this.handleGetSamples(options);
    }

    handleQuerySamples() {
        this.getQueryData(1);
    }

    handleChangePage(page) {
        this.getQueryData(page.current);
    }

    handleGetSamples(options) {
        if (this.state.isLoading) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                listPagedCycles(options)
                    .then(({ response, body }) => {
                        let obj = body.cycles;
                        if (this.isMountedFlag) {
                            this.setState({
                                pageNum: obj.pageNum,
                                pageSize: obj.pageSize,
                                totalCount: obj.totalCount,
                                sampleList: obj.list,
                                isLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                        }
                        this.props.setError(err);
                    });
            },
        );
    }

    handleDeleteSample(sampleId, pageNum = 1) {
        let { lang } = this.props;
        if (sampleId) {
            confirm({
                title: lang.confirmDeleteSample,
                onOk: () => {
                    deleteCycle(sampleId)
                        .then(({ response, body }) => {
                            message.success(lang.deletedSuccessfully);
                        })
                        .then(() => {
                            this.getQueryData(pageNum);
                        })
                        .catch((err) => {
                            this.props.setError(err);
                        });
                },
                onCancel() {},
            });
        }
    }

    handleEditSample(sampleId) {
        let editSampleUrl = this.setSampleInPartUrl();
        const search = apiUtility.getSearch();
        editSampleUrl = editSampleUrl + `samples/${sampleId}/edit${search}`;
        this.context.router.push(editSampleUrl);
    }
}

SampleManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: SampleManagementPage,
    stateProps: ['lang', 'appState', 'parts', 'plants', 'regions'],
    actionProps: ['setError'],
});
