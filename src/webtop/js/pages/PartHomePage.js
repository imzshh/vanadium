import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';

class PartHomePage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { lang, parts } = this.props;
        const { isLoading } = this.state;

        return (
            <div className="v-normal-container">
                <LoadingControl isLoading={isLoading} />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { appState, parts, listPartsRequest } = this.props;
        if (!parts || !parts.count()) {
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    listPartsRequest(() => {
                        this.isMountedFlag &&
                            this.setState({
                                isLoading: false,
                            });
                    });
                },
            );
        } else {
            this.pushFirstPart();
        }
    }

    componentDidUpdate(nextProps, nextStates) {
        if (nextProps.parts != this.props.parts) {
            this.pushFirstPart();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    pushFirstPart() {
        const { plants, projects, parts, appState, lang } = this.props;
        let partId = null;
        parts &&
            plants &&
            projects &&
            plants.forEach((plant) => {
                if (partId) {
                    return;
                }
                const plantId = plant.get('id');
                projects.forEach((project) => {
                    if (project.get('plantId') == plantId && !partId) {
                        const projectId = project.get('id');
                        const firstPart = parts.find((part) => part.get('projectId') == projectId && part.get('plantId') == plantId);
                        if (firstPart && webtop.hasPartPermission(appState, firstPart)) {
                            partId = firstPart.get('id');
                        }
                    }
                });
            });
        if (!partId) {
            const part = parts && parts.find((item, index) => index == 0);
            if (part) {
                partId = part.get('id');
            }
        }
        const search = apiUtility.getSearch();
        partId && this.context.router.push(`/parts/${partId}${search}`);
    }
}

PartHomePage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PartHomePage,
    stateProps: ['lang', 'appState', 'plants', 'projects', 'parts'],
    actionProps: ['listPartsRequest'],
});
