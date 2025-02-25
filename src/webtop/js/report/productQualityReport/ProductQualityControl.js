/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import ProductQualityTable from './ProductQualityTable';

class ProductQualityControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { params, config, componentState, lang, dataSource, title } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading } = this.state;
        const { regionId, DataSourceName, regionName } = params || {};
        const { dimensions } = dataSource || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : '';
        let dimensionIdsInRegion = null;
        if (dimensions && dimensions.length) {
            if (regionId || regionName) {
                const { parts } = this.props;
                const partId = dimensions[0].modelId;
                const part = parts && parts.getById(partId);
                const regions = part && part.get('regions');
                const region = regions && regions.find((item) => item.get('name') == regionName || item.get('id') == regionId);
                dimensionIdsInRegion = region && region.get('dimensionIds');
            }
        }

        let subTitle = '';
        if (!DataSourceName) {
            subTitle = lang.unBindDataSource;
        }

        const { borderWidth, borderColor, borderType } = config || {};
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        if (componentState == 'export') {
            return (
                <div className="v-report-chart" style={borderStyle}>
                    <ProductQualityTable
                        data={dataSource}
                        title={title}
                        componentState={componentState}
                        regionName={regionName}
                        dimensionIdsInRegion={dimensionIdsInRegion}
                    />
                </div>
            );
        }

        return (
            <div className="v-report-chart" style={borderStyle}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.dimensionQualityDataGrid} subTitle={subTitle} />
                <div className={chartClassName}>
                    <ProductQualityTable
                        data={dataSource}
                        title={title}
                        componentState={componentState}
                        regionName={regionName}
                        dimensionIdsInRegion={dimensionIdsInRegion}
                        onChange={this.handleTableTitleChange.bind(this)}
                        onFocus={this.handleComponentFocus.bind(this)}
                        onBlur={this.handleComponentBlur.bind(this)}
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, params } = this.props;
        const { DataSourceName } = params || {};
        this.setLoadDataTimeout();
        if (DataSourceName) {
            if (dataStatus != 100) {
                if (componentState == 'archived' || componentState == 'export') {
                    if (this.isRegionDataLoaded(this.props)) {
                        this.removeLoadDataTimeout();
                        onLoaded && onLoaded();
                    }
                }
            }
        } else {
            if (componentState == 'archived' || componentState == 'export') {
                if (this.isRegionDataLoaded(this.props)) {
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        }
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        return true;
    }

    componentWillReceiveProps(nextProps, nextState) {
        const { dataStatus, componentState } = nextProps;
        if (componentState != 'archived' && dataStatus != this.props.dataStatus) {
            this.setState({
                isLoading: dataStatus == 100,
            });
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { onLoaded, componentState, dataStatus } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != 100) {
                if (this.isRenderedComponent) {
                    return;
                }

                if (!this.isRegionDataLoaded(nextProps)) {
                    return;
                }

                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setLoadDataTimeout() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            }, timeout);
        }
    }

    removeLoadDataTimeout() {
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    isRegionDataLoaded(props) {
        const { params, dataSource } = props;
        const { regionId, regionName } = params || {};
        const { dimensions } = dataSource || {};
        if (dimensions && dimensions.length) {
            if (regionId || regionName) {
                const { parts } = props;
                const partId = dimensions[0].modelId;
                const part = parts && parts.getById(partId);
                const regions = part && part.get('regions');
                const region = regions && regions.find((item) => item.get('name') == regionName || item.get('id') == regionId);

                if (region) {
                    return true;
                }
            } else {
                return true;
            }
        }
    }

    handleComponentFocus(e) {
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleComponentBlur(e) {
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTableTitleChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityControl,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError'],
});
