/**
 * Created by Administrator on 2016/6/22.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import FeatureTree from '../components/FeatureTree';
import ThreeLevelNav from '../components/ThreeLevelNav';
import { Link } from 'react-router';
import { Menu } from 'antd';

class PointsDetailsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
        this.navMenu = webtopUtility.getPointsSubNav(props) || [];
    }

    render() {
        const { lang, routes, parts, plants, appState } = this.props;
        const { pointId, partId } = this.props.params;
        const { isLoading } = this.state;

        const part = partId && parts.getById(partId);
        const canViewDimension = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'dimension', 'view');
        if (!canViewDimension) {
            return <div>No permission</div>;
        }

        let url = `/parts/${partId}/points/${pointId}/`;

        let selectedKey = '';
        if (routes.length == 4) {
            selectedKey = routes[3].path;
        }

        const navList = webtopUtility.getPointsSubNav({ appState, plants, parts, partId, url, lang }),
            menuItem = [];
        if (navList && navList.length) {
            navList.forEach((item) => {
                menuItem.push(
                    <Menu.Item key={item.id}>
                        <Link to={item.url}>{item.name}</Link>
                    </Menu.Item>,
                );
            });
        }
        const dimensionPageUrl = `/parts/${partId}/partSetting/monitoringManagement`;

        return (
            <div className="v-relative-container">
                <div className="v-point-list-container">
                    <div className="v-point-list-header">
                        <span className="v-dimension-link">
                            <Link to={dimensionPageUrl}>{lang.managements}</Link>
                        </span>
                        <span className="v-dimension-title">{lang.pointMessage}</span>
                    </div>
                    <div className="v-point-list">
                        <FeatureTree
                            pointId={pointId}
                            partId={partId}
                            loading={isLoading}
                            onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}
                        ></FeatureTree>
                    </div>
                </div>
                <div className="v-point-children-page">
                    <ThreeLevelNav data={navList} routes={routes} context={this.context} url={url} />
                    <div className="v-three-nav-page">{this.props.children}</div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { pointId } = this.props.params;
        const navNode = this.navMenu.find((item) => item.id == pointId);
        pointId && !navNode && this.handleFeatureSelect(['dimension_' + pointId]);
        this.getDimensions(false);
    }

    componentDidUpdate(nextProps, nextState) {
        if (this.props.params.partId != nextProps.params.partId) {
            this.getDimensions(true);
        }
        const { isLoading } = this.state;
        if (isLoading != nextState.isLoading && !isLoading) {
            this.pushDimensionUrl();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getDimensions(isPush) {
        const { parts, getModelDetailRequest } = this.props;
        const { partId } = this.props.params;
        const model = parts && partId && parts.getById(partId);
        const dimensions = model && model.get('dimensions');
        if (!dimensions) {
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    getModelDetailRequest({ modelId: partId }, () => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                        }
                    });
                },
            );
        } else {
            isPush && this.pushDimensionUrl();
        }
    }

    pushDimensionUrl() {
        const { parts } = this.props;
        const { partId, pointId } = this.props.params;
        const model = parts && partId && parts.getById(partId);
        const search = apiUtility.getSearch();
        if (!model) {
            return;
        }
        const dimensions = model.get('dimensions');
        const regions = model.get('regions');
        let dimensionId = parseInt(pointId, 10) || '';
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

        const navNode = this.navMenu.find((item) => item.id == pointId);
        if (navNode) {
            url = `${url}/${navNode.id}${search}`;
        } else {
            url = `${url}${search}`;
        }
        this.context.router.push(url);
    }

    handleFeatureSelect(key) {
        if (!key || !key.length) {
            return;
        }
        let array = key[0].split('_');
        if (array[0] != 'dimension') {
            return;
        }
        const { appState, routes, plants, parts, lang } = this.props;
        const { partId } = this.props.params;
        let url = `/parts/${partId}/points/${array[1]}/`;
        const navList = webtopUtility.getPointsSubNav({ appState, plants, parts, partId, url, lang });
        if (routes.length == 3) {
            if (navList && navList.length) {
                url = navList[0].url;
            }
        } else if (routes.length == 4) {
            url = url + `${routes[3].path}`;
        }
        const search = apiUtility.getSearch();
        this.context.router.push(url + search);
    }
}

PointsDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PointsDetailsPage,
    stateProps: ['parts', 'plants', 'appState', 'lang'],
    actionProps: ['getModelDetailRequest'],
});
