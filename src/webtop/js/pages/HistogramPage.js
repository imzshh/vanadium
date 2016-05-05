/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import HistogramChart from '../components/HistogramChart';
import  QueryForm from  '../components/QueryForm';
import * as typeUtility from '../utilities/typeUtility';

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
const RadioGroup = Radio.Group;

function getUserSettingValue(userSettings, settingName, defaultValue) {
    const setting = userSettings.getById(settingName);
    if (!setting) {
        return defaultValue;
    }

    const value = setting.get('value');
    if (typeUtility.isUndefined(value)) {
        return defaultValue;
    }
    return value;
}

class HistogramPage extends Component {
    render() {
        const {lang, appState, models, regions} = this.props;
        let featuresOfModel, regionsOfModel;
        const {partCatalogCurrentNode} = appState;
        let selectedRegionId;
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
                            <QueryForm lang={lang} handleDataQuery={this.handleQuery.bind(this)}></QueryForm>
                        </Panel>
                        <Panel header="选择测点" key='2'>
                            <FeatureTree lang={lang}
                                         selectedRegionId={selectedRegionId}
                                         regions={regionsOfModel}
                                         features={featuresOfModel}
                                         onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}></FeatureTree>
                        </Panel>
                    </Collapse>
                </Col>
                <Col span="18">
                    <HistogramChart ></HistogramChart>
                </Col>
            </Row>
        </div>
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
        });
    }

    constructor() {
        super();
        this.state = {
            chartType: 'Average',
            visible: false,
            orderByDesc: true,
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
        };
    }

    shouldComponentUpdate(nextProps, nextState) {
        if (nextState != this.state || nextProps.appState.catalogTreeCurrentNode != this.props.appState.catalogTreeCurrentNode
            || !this.props.appState.catalogTreeCurrentNode) {

            return true;
        }
        return false;
    }

    componentWillUpdate(nextProps, nextState) {
        if (nextProps.paretoData == this.props.paretoData || !this.props.paretoData) {
            let {models, regions, appState} = nextProps;
            if (appState.catalogTreeCurrentNode) {
                let node = appState.catalogTreeCurrentNode.toString();
                if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' || node.split('-')[0] == 'model')) {
                    let options = {
                        limit: nextState.limit,
                        orderByDesc: nextState.orderByDesc,
                        calcModel: nextState.chartType
                    };
                    if (nextState.measuredAtFrom) {
                        options.measuredAtFrom = nextState.measuredAtFrom.toDateString();
                    }

                    if (nextState.measuredAtTo) {
                        options.measuredAtTo = nextState.measuredAtTo.toDateString();
                    }

                    this.props.getParetoDataRequest(options);
                }
            }
        }
    }
}

export default reduxUtility.connectComponent({
    component: ParetoPage,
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
    ]
});
