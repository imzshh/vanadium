/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from 'LoadingControl';

class PointsIndexPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { isLoading } = this.state;

        if (!this.isExistDimensions && !isLoading) {
            return (
                <div className="v-relative-container">
                    <div className="v-report-loading">
                        <div className="v-report-loading-content">{lang.noMeasurementInfo}</div>
                    </div>
                </div>
            );
        }

        return (
            <div className="v-relative-container">
                <LoadingControl isLoading={isLoading} />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getDimensionIdAndPushDimensionUrl();
    }

    componentDidUpdate(nextProps, nextState) {
        if (this.props.params.partId != nextProps.params.partId) {
            this.getDimensionIdAndPushDimensionUrl();
        }
        const { isLoading } = this.state;
        if (nextState.isLoading != isLoading && !isLoading) {
            this.pushDimensionUrl();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getDimensionIdAndPushDimensionUrl() {
        const { parts, setError, getModelDetailRequest } = this.props;
        const { partId } = this.props.params;
        const model = parts && partId && parts.getById(partId);
        if (model) {
            const dimensions = model.get('dimensions');
            const regions = model.get('regions');
            if (!dimensions) {
                this.setState(
                    {
                        isLoading: true,
                    },
                    () => {
                        this.isExistDimensions = false;
                        getModelDetailRequest({ modelId: partId }, (err, data) => {
                            this.isExistDimensions = data && data.dimensions && data.dimensions.length;
                            if (this.isMountedFlag) {
                                this.setState({
                                    isLoading: false,
                                });
                            }
                            setError(err);
                        });
                    },
                );
            } else {
                this.pushDimensionUrl();
            }
        }
    }

    pushDimensionUrl() {
        const { parts } = this.props;
        const { partId } = this.props.params;
        const model = parts && partId && parts.getById(partId);
        if (!model) {
            return;
        }
        const dimensions = model.get('dimensions');
        const regions = model.get('regions');
        let dimensionId = '';
        regions &&
            regions.forEach((region) => {
                const dimensionIds = region.get('dimensionIds');
                if (!dimensionId && dimensionIds) {
                    dimensionId = dimensionIds.find((id, index) => index == 0);
                }
            });

        if (!dimensionId) {
            const dimension = dimensions && dimensions.find((item, index) => index == 0);
            dimensionId = dimension && dimension.get('id');
        }

        let url = `/parts/${partId}/points`;
        if (dimensionId) {
            url = `/parts/${partId}/points/${dimensionId}`;
        }
        const search = apiUtility.getSearch();
        this.context.router.push(url + search);
    }
}

PointsIndexPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PointsIndexPage,
    stateProps: ['parts', 'lang'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
