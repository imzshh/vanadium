/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, { Component } from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import { getFormConfig } from './reportFormConfigIndex';
import GroupControl from './GroupControl';
import uuid from 'node-uuid';
import FontAwesome from 'FontAwesome';
import SelectPointsModal from '../components/SelectPointsModal';

class ReportComponentListControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dimensionSelectModalVisible: false,
            componentType: null,
        };
    }

    render() {
        const { lang, partId, selectedKey } = this.props;
        const { dimensionSelectModalVisible } = this.state;

        const { from } = apiUtility.getParams() || {};

        if (from == 'protal') {
            return (
                <div>
                    <GroupControl title={lang.basic}>
                        <ul className="v-tool-list v-tool-margin v-tools-padding">
                            <li
                                draggable={true}
                                className={selectedKey == 'text' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'text');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'text')}
                            >
                                <FontAwesome type="file-text-o" />
                                <span>{lang.text}</span>
                            </li>
                            <li
                                draggable={true}
                                className={selectedKey == 'image' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'image');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'image')}
                            >
                                <FontAwesome type="picture-o" />
                                <span>{lang.image}</span>
                            </li>
                            <li
                                draggable={true}
                                className={selectedKey == 'line' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'line');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'line')}
                            >
                                <FontAwesome type="minus" />
                                <span>{lang.straightLine}</span>
                            </li>
                            <li
                                draggable={true}
                                className={selectedKey == 'pagination' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'pagination');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'pagination')}
                            >
                                <FontAwesome type="paperclip" />
                                <span>{lang.pagination}</span>
                            </li>
                        </ul>
                    </GroupControl>
                    <GroupControl title={lang.quality}>
                        <ul className="v-tool-list v-tool-margin v-tools-padding">
                            <li
                                draggable={true}
                                className={selectedKey == 'tidyDimensionChart' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'tidyDimensionChart');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'tidyDimensionChart')}
                            >
                                <FontAwesome type="square-o" />
                                <span>{`${lang.dimensionInfoBox}(${lang.simplification})`}</span>
                                <div className="v-add-multiple-btn" onClick={this.handleAddMultipleTidyDimensions.bind(this)}>
                                    <FontAwesome type="plus" />
                                </div>
                            </li>
                            {/*<li onDragEnd={(e) => {this.handleSetReportBox(e,'boxPlotChart')}} draggable={true}
                                onClick={(e) => this.handleSelectComponent(e,'boxPlotChart')}>
                                <FontAwesome type="square-o"/><span>{lang.boxPlot}</span>
                                <div className="v-add-multiple-btn" onClick={this.handleAddMultipleBoxPlots.bind(this)}>
                                    <FontAwesome type="plus"/>
                                </div>
                            </li>*/}
                            <li
                                draggable={true}
                                className={selectedKey == 'partSizeQualificationRate' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'partSizeQualificationRate');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'partSizeQualificationRate')}
                            >
                                <FontAwesome type="line-chart" />
                                <span>{lang.partSizeQualificationRateChart}</span>
                            </li>
                            <li
                                draggable={true}
                                className={selectedKey == 'sampleInfo' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'sampleInfo');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'sampleInfo')}
                            >
                                <FontAwesome type="info" />
                                <span>{lang.sampleInfo}</span>
                            </li>
                            <li
                                draggable={true}
                                className={selectedKey == 'FMOutOfToleranceDistributionChart' ? 'v-tool-list-item-selected' : ''}
                                onDragEnd={(e) => {
                                    this.handleSetReportBox(e, 'FMOutOfToleranceDistributionChart');
                                }}
                                onClick={(e) => this.handleSelectComponent(e, 'FMOutOfToleranceDistributionChart')}
                            >
                                <FontAwesome type="info" />
                                <span>{lang.FMOutOfToleranceDistributionChart}</span>
                            </li>
                        </ul>
                    </GroupControl>
                    <SelectPointsModal
                        visible={dimensionSelectModalVisible}
                        multiple={true}
                        partId={partId}
                        expandAllTree={false}
                        onCancel={this.handleHideSelectDimensionModal.bind(this)}
                        onSelect={this.handleSureSelectedDimensionId.bind(this)}
                    />
                </div>
            );
        }

        return (
            <div>
                <GroupControl title={lang.basic}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li
                            draggable={true}
                            className={selectedKey == 'text' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'text');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'text')}
                        >
                            <FontAwesome type="file-text-o" />
                            <span>{lang.text}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'image' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'image');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'image')}
                        >
                            <FontAwesome type="picture-o" />
                            <span>{lang.image}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'line' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'line');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'line')}
                        >
                            <FontAwesome type="minus" />
                            <span>{lang.straightLine}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'pagination' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'pagination');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'pagination')}
                        >
                            <FontAwesome type="paperclip" />
                            <span>{lang.pagination}</span>
                        </li>
                    </ul>
                </GroupControl>
                <GroupControl title={lang.quality}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li
                            draggable={true}
                            className={selectedKey == 'tendencyChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'tendencyChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'tendencyChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.tendencyChart}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'histogramChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'histogramChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'histogramChart')}
                        >
                            <FontAwesome type="bar-chart" />
                            <span>{lang.histogramChart}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'controlChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'controlChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'controlChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.controlChart}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'tidyDimensionChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'tidyDimensionChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'tidyDimensionChart')}
                        >
                            <FontAwesome type="square-o" />
                            <span>{`${lang.dimensionInfoBox}(${lang.simplification})`}</span>
                            <div className="v-add-multiple-btn" onClick={this.handleAddMultipleTidyDimensions.bind(this)}>
                                <FontAwesome type="plus" />
                            </div>
                        </li>
                        {/*<li onDragEnd={(e) => {this.handleSetReportBox(e,'boxPlotChart')}} draggable={true}
                            onClick={(e) => this.handleSelectComponent(e,'boxPlotChart')}>
                            <FontAwesome type="square-o"/><span>{lang.boxPlot}</span>
                            <div className="v-add-multiple-btn" onClick={this.handleAddMultipleBoxPlots.bind(this)}>
                                <FontAwesome type="plus"/>
                            </div>
                        </li>*/}
                        {/* <li onDragEnd={(e) => {this.handleSetReportBox(e,'dimensionChart')}} draggable={true}
                            onClick={(e) => this.handleSelectComponent(e,'dimensionChart')}>
                            <FontAwesome type="square-o"/><span>{lang.dimensionInfoBox}</span>
                            <div className="v-add-multiple-btn" onClick={this.handleAddMultipleDimensions.bind(this)}>
                                <FontAwesome type="plus"/>
                            </div>
                        </li> */}
                        <li
                            draggable={true}
                            className={selectedKey == 'cpOrPpChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'cpOrPpChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'cpOrPpChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.cpCpkReport}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'sixSigmaChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'sixSigmaChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'sixSigmaChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.sixSigmaReport}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'ciiChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'ciiChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'ciiChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.ciiReport}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'paretoChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'paretoChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'paretoChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.paretoChart}</span>
                        </li>
                        {/* <li onDragEnd={(e) => {this.handleSetReportBox(e,'skeletonChart')}} draggable={true}
                            onClick={(e) => this.handleSelectComponent(e,'skeletonChart')}>
                            <FontAwesome type="line-chart"/><span>{lang.skeletonChart}</span>
                        </li> */}
                        <li
                            draggable={true}
                            className={selectedKey == 'qualificationRateChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'qualificationRateChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'qualificationRateChart')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.qualificationRateChart}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'partSizeQualificationRate' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'partSizeQualificationRate');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'partSizeQualificationRate')}
                        >
                            <FontAwesome type="line-chart" />
                            <span>{lang.partSizeQualificationRateChart}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'productQualityReport' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'productQualityReport');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'productQualityReport')}
                        >
                            <FontAwesome type="table" />
                            <span>{lang.dimensionQualityDataGrid}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'sampleInfo' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'sampleInfo');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'sampleInfo')}
                        >
                            <FontAwesome type="info" />
                            <span>{lang.sampleInfo}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'measuredValueInfo' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'measuredValueInfo');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'measuredValueInfo')}
                        >
                            <FontAwesome type="info" />
                            <span>{lang.measuringValueInfo}</span>
                        </li>
                        <li
                            draggable={true}
                            className={selectedKey == 'FMOutOfToleranceDistributionChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'FMOutOfToleranceDistributionChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'FMOutOfToleranceDistributionChart')}
                        >
                            <FontAwesome type="info" />
                            <span>{lang.FMOutOfToleranceDistributionChart}</span>
                        </li>
                    </ul>
                </GroupControl>
                <GroupControl title={lang.threeDimensionalModel}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li
                            draggable={true}
                            className={selectedKey == 'threeDimensionalDeviationVisualizationChart' ? 'v-tool-list-item-selected' : ''}
                            onDragEnd={(e) => {
                                this.handleSetReportBox(e, 'threeDimensionalDeviationVisualizationChart');
                            }}
                            onClick={(e) => this.handleSelectComponent(e, 'threeDimensionalDeviationVisualizationChart')}
                        >
                            <FontAwesome type="info" />
                            <span>{lang.vehicleModel}</span>
                        </li>
                    </ul>
                </GroupControl>
                <SelectPointsModal
                    visible={dimensionSelectModalVisible}
                    expandAllTree={false}
                    multiple={true}
                    partId={partId}
                    onCancel={this.handleHideSelectDimensionModal.bind(this)}
                    onSelect={this.handleSureSelectedDimensionId.bind(this)}
                />
            </div>
        );
    }

    handleSelectComponent(e, type) {
        const { onSelect, lang } = this.props;
        if (type) {
            let attributes = this.adjustComponentConfig(type);
            onSelect &&
                onSelect({
                    type: type,
                    id: uuid.v1(),
                    attributes: attributes,
                });
        }
    }

    handleSetReportBox(e, type) {
        const { onDrag, lang } = this.props;
        if (type) {
            let attributes = this.adjustComponentConfig(type);
            onDrag &&
                onDrag({
                    type: type,
                    id: uuid.v1(),
                    attributes: attributes,
                });
        }
    }

    adjustComponentConfig(type) {
        const { lang } = this.props;
        const componentAttributes = getFormConfig(lang, type);
        let attributes = [];
        componentAttributes &&
            componentAttributes.forEach((item) => {
                const { value, name, valueSource, sourceFieldName, controlProps } = item;
                if (sourceFieldName) {
                    attributes.push({ name, valueSource, sourceFieldName, controlProps });
                } else {
                    attributes.push({ value, name, valueSource, controlProps });
                }
            });
        return attributes;
    }

    handleHideSelectDimensionModal() {
        this.setState({
            dimensionSelectModalVisible: false,
        });
    }

    handleAddMultipleTidyDimensions(e) {
        e.preventDefault();
        e.stopPropagation();
        this.setState({
            dimensionSelectModalVisible: true,
            componentType: 'tidyDimensionChart',
        });
    }

    handleAddMultipleBoxPlots() {
        this.setState({
            dimensionSelectModalVisible: true,
            componentType: 'boxPlotChart',
        });
    }

    handleAddMultipleDimensions() {
        this.setState({
            dimensionSelectModalVisible: true,
            componentType: 'dimensionChart',
        });
    }

    handleSureSelectedDimensionId(keys, rows) {
        this.setState(
            {
                dimensionSelectModalVisible: false,
            },
            () => {
                const { onCreateMultiple } = this.props;
                if (rows && rows.length) {
                    let top = 0,
                        left = 0;
                    const components = [];
                    rows.forEach((row) => {
                        const component = this.createDimensionChart(row.code, top, left);
                        components.push(component);
                        top += 10;
                        left += 10;
                    });
                    onCreateMultiple && onCreateMultiple(components);
                }
            },
        );
    }

    createDimensionChart(dimensionName, top, left) {
        const { lang } = this.props;
        const { componentType } = this.state;
        const component = {
            type: componentType,
            id: uuid.v1(),
            attributes: [],
        };
        if (componentType) {
            let attributes = {};
            const componentAttributes = getFormConfig(lang, componentType);
            componentAttributes &&
                componentAttributes.forEach((item) => {
                    const { value, name, valueSource, sourceFieldName, controlProps } = item;
                    if (sourceFieldName) {
                        attributes[name] = { name, valueSource, sourceFieldName, controlProps };
                    } else {
                        if (name == 'top') {
                            attributes[name] = { value: top || value, name, valueSource, controlProps };
                        } else if (name == 'left') {
                            attributes[name] = { value: left || value, name, valueSource, controlProps };
                        } else if (name == 'dimensionName') {
                            attributes[name] = { value: dimensionName, name, valueSource, controlProps };
                        } else {
                            attributes[name] = { value, name, valueSource, controlProps };
                        }
                    }
                });
            component.attributes = attributes;
        }
        return component;
    }
}

export default reduxUtility.connectComponent({
    component: ReportComponentListControl,
    stateProps: ['lang'],
    actionProps: [],
});
