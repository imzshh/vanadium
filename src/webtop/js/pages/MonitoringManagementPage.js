/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import MonitoringManagementTable from '../components/MonitoringManagementTable';
import LeadDimensionsMessageModal from '../components/LeadDimensionsMessageModal';
import DeletedMonitoringTable from '../components/DeletedMonitoringTable';
import RegionManagementModal from '../components/RegionManagementModal';
import FunctionSizeModal from '../components/FunctionSizeModal';
import DeviceModal from '../components/DeviceModal';
import ModalControl from '../components/ModalControl';
import { Button, message, Form, Input, Modal, Select } from 'antd';
const FormItem = Form.Item;
const confirm = Modal.confirm;
const Option = Select.Option;

import { deleteDimensions, listFixtures } from '../apis/dimensionsApi';

class MonitoringManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            queryValue: '',
            functionSizeVisible: false,
            isUpdateDimension: false,
            leadDimensionsModalVisible: false,
            regionVisible: false,
            deviceVisible: false,
            DeletedMonitoringVisible: false,
            feature: {},
            fixtures: [],
            IsCreateDimension: false,
            deleteConfirmVisible: false,
            importFunctionalDimensionsModalVisible: false,
            isImportingFunctionalDimensions: false,
            hasFile: false,
            regionCondition: '',
        };
    }
    render() {
        const { lang, params, appState, parts, plants } = this.props;
        const {
            feature,
            regionVisible,
            deviceVisible,
            DeletedMonitoringVisible,
            fixtures,
            functionSizeVisible,
            queryValue,
            leadDimensionsModalVisible,
            isCreateDimension,
            isUpdateDimension,
            importFunctionalDimensionsModalVisible,
            isImportingFunctionalDimensions,
            hasFile,
        } = this.state;
        const { partId = '', regionId = '' } = this.props.params;

        const part = parts && partId && parts.getById(partId);
        const hasDimensionManagementPermission = part && webtopUtility.hasPermissionOfDimensionManagement(appState, plants, part);
        let dimensions = [];
        let regions = [];
        if (part) {
            dimensions = part.get('dimensions') || [];
            regions = part.get('regions') || [];
        }

        var serializedDimensionIds = '';

        const { selectedDimensionIds, regionCondition } = this.state;
        if (selectedDimensionIds) {
            serializedDimensionIds = selectedDimensionIds.join(',');
        }
        const exportDimensionsUrl = `/export/dimensions?modelId=${partId}&regionId=${regionCondition}`;
        const exportFunctionalDimensionsUrl = `/export/functionalDimensions?modelId=${partId}&dimensionIds=${serializedDimensionIds}`;
        const actionUrl = `/import/functionalDimensions?modelId=${partId}&callback=parent.__callback`;

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };

        const formBtnLayout = {
            wrapperCol: { span: 12, offset: 8 },
        };

        if (!hasDimensionManagementPermission) {
            return 'no permission';
        }

        return (
            <div ref="container">
                <div className="v-toolbar v-btn-list-padding">
                    <Button onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.newFunctionSize}</Button>
                    <Button onClick={this.handlerNewDimensionClick.bind(this)}>{lang.createDimension}</Button>
                    <Button onClick={this.handlerEditFeatureClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handlerDeleteFeature.bind(this)}>{lang.delete}</Button>
                    <Button onClick={this.handlerRegionManagementClick.bind(this)}>{lang.regionManagement}</Button>
                    <Button onClick={this.handleDeletedMonitoringClick.bind(this)}>{lang.deletedMonitoring}</Button>
                    <Button>
                        <a href={exportDimensionsUrl}>{lang.exportMonitoringMessage}</a>
                    </Button>
                    <Button onClick={this.handleLeadMonitoringMessageClick.bind(this)}>{lang.leadMonitoringMessage}</Button>
                    <Button>
                        <a href={exportFunctionalDimensionsUrl}>{lang.exportFunctionalDimensions}</a>
                    </Button>
                    <Button onClick={() => this.setState({ importFunctionalDimensionsModalVisible: true })}>{lang.importFunctionalDimensions}</Button>
                    <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>
                    <LeadDimensionsMessageModal
                        partId={partId}
                        visible={leadDimensionsModalVisible}
                        onShowModal={this.handleShowOrHideLeadDimensionsModal.bind(this)}
                    />
                    <FunctionSizeModal
                        partId={partId}
                        isCreateDimension={isCreateDimension}
                        functionSizeVisible={functionSizeVisible}
                        feature={isUpdateDimension ? feature : {}}
                        onShowModal={this.handleDisplayFeatureModal.bind(this)}
                    />
                    <RegionManagementModal
                        partId={partId}
                        regionVisible={regionVisible}
                        dimensions={dimensions}
                        regions={regions}
                        onShowModal={this.handleDisplayRegionModal.bind(this)}
                    />
                    <DeletedMonitoringTable partId={partId} visible={DeletedMonitoringVisible} onCancel={this.handleDisplayDeletedMonitoringModal.bind(this)} />
                    <DeviceModal
                        deviceVisible={deviceVisible}
                        fixtures={fixtures}
                        feature={feature}
                        onShowModal={this.handleDisplayDeviceModal.bind(this)}
                        onListDevices={this.getDevicesList.bind(this)}
                    />
                    <ModalControl
                        maskClosable={true}
                        title={lang.sureDeletePoint}
                        visible={this.state.deleteConfirmVisible}
                        footer={null}
                        onCancel={() => this.setState({ deleteConfirmVisible: false })}
                    >
                        <div className="v-toolbar v-btn-list-padding" style={{ textAlign: 'right' }}>
                            <Button onClick={() => this.setState({ deleteConfirmVisible: false })}>{lang.cancel}</Button>
                            <Button type="danger" onClick={() => this.handleDeleteDimensions(true)}>
                                {lang.permanentlyDelete}
                            </Button>
                            <Button type="primary" onClick={() => this.handleDeleteDimensions(false)}>
                                {lang.moveToDimensionRecycleBin}
                            </Button>
                        </div>
                    </ModalControl>
                    <ModalControl
                        visible={importFunctionalDimensionsModalVisible}
                        title={lang.importFunctionalDimensions}
                        footer={false}
                        onCancel={() => this.setState({ importFunctionalDimensionsModalVisible: false })}
                    >
                        <div className="v-import-report-container">
                            <FormItem {...formItemLayout} label={lang.selectFile}>
                                <form
                                    method="post"
                                    ref="importFunctionDimensionsForm"
                                    encType="multipart/form-data"
                                    target="importFunctionDimensionsTarget"
                                    action={actionUrl}
                                >
                                    <Button type="primary" disabled={isImportingFunctionalDimensions} className="v-position-relative">
                                        {lang.selectFile}
                                        <input
                                            type="file"
                                            name="file"
                                            className="v-upload-file"
                                            onChange={this.handleExportedDimensionsFileChange.bind(this)}
                                        />
                                    </Button>
                                </form>
                                <iframe name="importFunctionDimensionsTarget" style={{ display: 'none' }}></iframe>
                            </FormItem>
                            <FormItem {...formBtnLayout}>
                                <Button
                                    type="primary"
                                    loading={isImportingFunctionalDimensions}
                                    disabled={isImportingFunctionalDimensions || !hasFile}
                                    onClick={this.handleImportFunctionalDimensions.bind(this)}
                                >
                                    {lang.lead}
                                </Button>
                            </FormItem>
                        </div>
                    </ModalControl>
                </div>
                <div className="v-toolbar v-btn-list-padding">
                    <Select style={{ width: 150 }} onChange={this.handleRegionCondition.bind(this)} value={regionCondition}>
                        <Option key="" value="">
                            {lang.allPoints}
                        </Option>
                        {regions &&
                            regions.map((region) => {
                                return (
                                    <Option key={region.get('id')} value={region.get('id')}>
                                        {region.get('name')}
                                    </Option>
                                );
                            })}
                    </Select>
                    <Input type="text" style={{ width: 250 }} placeholder={lang.query} onChange={this.handleQueryInputValueChange.bind(this)} />
                </div>
                <div className="v-padding-left-right-ten">
                    <MonitoringManagementTable
                        queryValue={queryValue}
                        regionCondition={regionCondition}
                        onRowSelectionChange={this.handleRowSelectionChange.bind(this)}
                        onClickRow={this.handleGetFeature.bind(this)}
                        params={params}
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { partId } = this.props.params;
        partId && reduxUtility.getModelDetailsByModelId(partId, this.props);
    }

    componentDidUpdate(nextProps) {
        const { partId } = this.props.params;
        const isUpdate = nextProps.params.partId != partId && partId;
        if (isUpdate) {
            this.setState({
                selectedDimensionIds: [],
            });
            reduxUtility.getModelDetailsByModelId(partId, this.props);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleExportedDimensionsFileChange(e) {
        if (e && e.target && e.target.files[0]) {
            let fileName = e.target.files[0].name;
            if (fileName) {
                let lastIndex = fileName.lastIndexOf('.');
                if (lastIndex) {
                    fileName = fileName.slice(0, lastIndex);
                }
            }
            this.setState({
                hasFile: true,
            });
        }
    }

    handleImportFunctionalDimensions() {
        const { lang } = this.props;
        window.__callback = (data) => {
            this.setState({
                isImportingFunctionalDimensions: false,
            });
            if (data && data.error) {
                message.error(data.error);
                return;
            } else {
                this.setState({
                    importFunctionalDimensionsModalVisible: false,
                });
                message.success(lang.importSuccessfully);
            }
            const $form = ReactDOM.findDOMNode(this.refs.importFunctionDimensionsForm);
            $form && $form.reset();
            const { partId } = this.props.params;
            partId && this.props.getModelDetailRequest({ modelId: partId });
            this.setState({
                selectedDimensionIds: [],
            });
        };

        const { isImportingFunctionalDimensions, hasFile } = this.state;
        if (isImportingFunctionalDimensions || !hasFile) {
            return;
        }
        this.setState(
            {
                isImportingFunctionalDimensions: true,
            },
            () => {
                const $form = ReactDOM.findDOMNode(this.refs.importFunctionDimensionsForm);
                $form && $form.submit();
            },
        );
    }

    handleShowOrHideLeadDimensionsModal(visible) {
        this.setState({
            leadDimensionsModalVisible: visible,
        });
    }

    handleQueryInputValueChange(e) {
        this.setState({
            queryValue: e.target.value,
        });
    }

    handleGetFeature(feature) {
        this.setState({
            feature: feature,
        });
    }

    handlerDeleteFeature() {
        const { selectedDimensionIds } = this.state;
        if (!selectedDimensionIds || !selectedDimensionIds.length) {
            return;
        }

        this.setState({
            deleteConfirmVisible: true,
        });
    }

    handleDeleteDimensions(permanently) {
        const { lang, setError } = this.props;
        const { selectedDimensionIds } = this.state;
        deleteDimensions(selectedDimensionIds, permanently)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                if (this.isMountedFlag) {
                    const { partId } = this.props.params;
                    partId && this.props.getModelDetailRequest({ modelId: partId });
                    this.setState({
                        selectedDimensionIds: [],
                    });
                }
                this.setState({
                    deleteConfirmVisible: false,
                });
            })
            .catch((err) => {
                this.isMountedFlag && setError(err);
            });
    }

    handleLeadMonitoringMessageClick() {
        this.setState({
            leadDimensionsModalVisible: true,
        });
    }

    handlerNewFunctionSizeClick() {
        this.setState({
            functionSizeVisible: true,
            isUpdateDimension: false,
            isCreateDimension: false,
        });
    }

    handlerNewDimensionClick() {
        this.setState({
            functionSizeVisible: true,
            isUpdateDimension: false,
            isCreateDimension: true,
        });
    }

    handlerEditFeatureClick() {
        const { feature } = this.state;
        if (feature.key) {
            this.setState({
                functionSizeVisible: true,
                isUpdateDimension: true,
                isCreateDimension: !feature.isFunctional,
            });
        }
    }

    handleDisplayFeatureModal(visible) {
        this.setState({
            functionSizeVisible: visible,
        });
    }

    handlerRegionManagementClick() {
        this.setState({
            regionVisible: true,
        });
    }

    handleDisplayRegionModal(visible) {
        this.setState({
            regionVisible: visible,
        });
    }

    handleDeletedMonitoringClick() {
        this.setState({
            DeletedMonitoringVisible: true,
        });
    }

    handleDisplayDeletedMonitoringModal(visible) {
        this.setState({
            DeletedMonitoringVisible: visible,
        });
    }

    handlerRelevantDeviceClick() {
        const { feature } = this.state;
        if (feature.key) {
            this.getDevicesList();
            this.setState({
                deviceVisible: true,
            });
        }
    }

    getDevicesList() {
        const { feature } = this.state;
        if (feature && feature.key) {
            listFixtures(feature.key)
                .then(({ response, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            fixtures: body.fixtures,
                        });
                    }
                })
                .catch((err) => {
                    this.isMountedFlag && this.props.setError(err);
                });
        }
    }

    handleDisplayDeviceModal(visible) {
        this.setState({
            deviceVisible: visible,
        });
    }

    handleRowSelectionChange(selectedRowKeys, selectedRows) {
        this.setState({
            selectedDimensionIds: selectedRowKeys,
        });
    }

    handleRegionCondition(value) {
        this.setState({
            regionCondition: value,
        });
    }
}

MonitoringManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: MonitoringManagementPage,
    stateProps: ['appState', 'lang', 'parts', 'plants'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
