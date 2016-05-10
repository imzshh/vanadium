/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import HistogramChart from '../components/HistogramChart';
import SampleQueryForm from  '../components/SampleQueryForm';
import * as typeUtility from '../utilities/typeUtility';
import  FeatureTree from '../components/FeatureTree';
import * as histogramApi from  '../apis/histogramApi';
import ExportAction from '../actions/exportActions';

import {
    Row,
    Col,
    Collapse,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox,
    Select,
    message,
    Modal
} from 'antd';
const Panel = Collapse.Panel;

class HistogramPage extends Component {
    render() {
        const {lang, appState, models, regions} = this.props;
        let featuresOfModel, regionsOfModel, selectedRegionId;
        const {partCatalogCurrentNode} = appState;
        if (partCatalogCurrentNode) {
            let modelId;
            if (partCatalogCurrentNode.type === 'part') {
                modelId = partCatalogCurrentNode.id;
            } else if (partCatalogCurrentNode.type === 'region') {
                selectedRegionId = partCatalogCurrentNode.id;
                let region = regions.getById(partCatalogCurrentNode.id);
                if (region) {
                    modelId = region.get('modelId');
                }
            }

            let model = models.getById(modelId);
            if (model) {
                featuresOfModel = model.get('features');
                regionsOfModel = model.get('regions');
            }
        }
        return <div>
            <Row>
                <Col span="6">
                    <Collapse defaultActiveKey={['1','2']}>
                        <Panel header={lang.showFormatter} key='1'>
                            <SampleQueryForm lang={lang} handleDataQuery={this.handleQuery.bind(this)}></SampleQueryForm>
                        </Panel>
                        <Panel header="选择测点" key='2'>
                            <FeatureTree lang={lang}
                                         selectedRegionId={selectedRegionId}
                                         regions={regionsOfModel}
                                         features={featuresOfModel}
                                         onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}></FeatureTree>
                        </Panel>
                        <Panel header="导出" key='3'>
                            <Button type="primary" onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                        </Panel>
                    </Collapse>
                </Col>
                <Col span="18">
                    <HistogramChart histogramData={this.state.histogramData}></HistogramChart>
                </Col>
            </Row>
        </div>
    }

    handleExportPdf() {
        const appState = this.props.appState;
        if (!appState.featureCurrentNode) {
            message.error('请先选择测点!');
            return;
        }
        let options = this._handleQuery(appState.featureCurrentNode.toString());
        ExportAction('histogramReport', options);
    }

    handleFeatureSelect(key) {
        this.props.changeAppState({featureCurrentNode: key});
    }

    handleQuery(measuredAtFrom, measuredAtTo, limit, codes) {
        this.setState({
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            limit: limit,
            codes: codes,
        }, ()=> {
            this.handleQueryHistogramData(this.props.appState.featureCurrentNode.toString());
        });
    }

    constructor() {
        super();
        this.state = {
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            histogramData: null,
        };
    }

    handleQueryHistogramData(key) {
        let options = this._handleQuery(key);
        let histogramData = histogramApi.getHistogramData(options).then(({response, body}) => {
            this.setState({histogramData: body.values});
        });
    }

    _handleQuery(key) {
        let dimensionId = key.split('_')[1];
        let options = {
            dimensionId: dimensionId,
            limit: this.state.limit,
            codes: this.state.codes
        };
        if (this.state.measuredAtFrom) {
            options.measuredAtFrom = this.state.measuredAtFrom;
        }

        if (this.state.measuredAtTo) {
            options.measuredAtTo = this.state.measuredAtTo;
        }
        return options;
    }

    componentWillReceiveProps(nextProps) {
        const {partCatalogCurrentNode, featureCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }

        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
    }

    componentWillUpdate(nextProps, nextState) {
        if (nextProps.appState.featureCurrentNode != this.props.appState.featureCurrentNode && nextProps.appState.featureCurrentNode) {
            let histogramData = this.handleQueryHistogramData(nextProps.appState.featureCurrentNode.toString());
            this.setState({histogramData: histogramData});
        }
    }
}

export default reduxUtility.connectComponent({
    component: HistogramPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
