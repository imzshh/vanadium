/**
 * Created by benyue.liu on 2017/6/14.
 */
import React, { Component } from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import MeasuredValueInfo from './MeasuredValueInfo';
import { getMeasuredValueInfoConfig } from './MeasuredValueInfoControlConfig';

class MeasuredValueInfoControl extends Component {
    render() {
        const { selected, dataSource, componentState, isMoving, lang, dataSourceNames } = this.props;
        const formConfig = getMeasuredValueInfoConfig(lang);
        const { top, left, DataSourceName, dimensionId, labelType, position, isShowLabelName, isShowDimensionName } =
            objectUtility.integratedReportComponentData(this.props, formConfig);

        const infoConfig = { labelType, position, top, left, isShowLabelName, isShowDimensionName };
        const params = {};

        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) > -1) {
            params.DataSourceName = DataSourceName;
        }

        let currentDimension = null;
        let dataStatus = null;
        if (params.DataSourceName && dataSource) {
            dataSource.forEach((item) => {
                const { data, name, status } = item;
                const { dimensions } = data || {};
                if (name == DataSourceName) {
                    dataStatus = status;
                    dimensions &&
                        dimensions.forEach((dimension) => {
                            if (dimension.id == dimensionId) {
                                currentDimension = dimension;
                            }
                        });
                }
            });
        }

        if (componentState == 'archived') {
            return (
                <MeasuredValueInfo
                    selected={selected}
                    componentState={componentState}
                    dataSource={currentDimension}
                    config={infoConfig}
                    params={params}
                    dataStatus={dataStatus}
                    isMoving={isMoving}
                    onLoaded={this.handleListenInfoLoaded.bind(this)}
                />
            );
        }

        let defaultStyle = { position: 'absolute', top, left };

        return (
            <div style={defaultStyle} onMouseDown={this.handleMoveMeasuredValueInfo.bind(this)} onClick={this.handleSelectMeasuredValueInfo.bind(this)}>
                <MeasuredValueInfo
                    selected={selected}
                    componentState={componentState}
                    dataSource={currentDimension}
                    config={infoConfig}
                    params={params}
                    dataStatus={dataStatus}
                    isMoving={isMoving}
                    onLoaded={this.handleListenInfoLoaded.bind(this)}
                />
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, lang, dataSource, selected, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            return (
                selected != nextProps.selected ||
                lang != nextProps.lang ||
                dataSource != nextProps.dataSource ||
                nextProps.isMoving ||
                nextProps.isZoom ||
                isUpdate != nextProps.isUpdate ||
                !objectUtility.isEqualAttributeObj(nextProps.component.attributes, component.attributes)
            );
        } else {
            return true;
        }
    }

    handleListenInfoLoaded() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleMoveMeasuredValueInfo(e) {
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectMeasuredValueInfo(e) {
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }
}

export default reduxUtility.connectComponent({
    component: MeasuredValueInfoControl,
    stateProps: ['lang'],
    actionProps: [],
});
